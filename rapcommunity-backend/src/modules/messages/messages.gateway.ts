import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

@WebSocketGateway({
  namespace: '/chat',
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class MessagesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // 用户ID -> Socket ID 映射
  private userSockets = new Map<string, string>();

  constructor(
    private readonly messagesService: MessagesService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');
      
      if (!token) {
        client.emit('error', { code: 'UNAUTHORIZED', message: '未提供认证令牌' });
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_SECRET'),
      });

      client.userId = payload.sub;
      this.userSockets.set(payload.sub, client.id);

      // 加入用户专属房间
      client.join(`user:${payload.sub}`);

      // 发送未读消息数
      const total = await this.messagesService.getUnreadCount(payload.sub);
      const conversations = await this.messagesService.getUnreadCounts(payload.sub);
      client.emit('unread_count', { total, conversations });

      // 通知好友上线
      this.server.emit('online', { userId: payload.sub });
    } catch (error) {
      client.emit('error', { code: 'UNAUTHORIZED', message: '认证失败' });
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      this.userSockets.delete(client.userId);
      // 通知好友下线
      this.server.emit('offline', { userId: client.userId });
    }
  }

  @SubscribeMessage('join')
  async handleJoin(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ) {
    if (!client.userId) return;
    client.join(`conversation:${data.conversationId}`);
  }

  @SubscribeMessage('leave')
  async handleLeave(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ) {
    if (!client.userId) return;
    client.leave(`conversation:${data.conversationId}`);
  }

  @SubscribeMessage('message')
  async handleMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string; content: string; type?: string; tempId?: string },
  ) {
    if (!client.userId) return;

    try {
      const dto: SendMessageDto = {
        content: data.content,
        messageType: data.type as any,
        tempId: data.tempId,
      };

      const message = await this.messagesService.sendMessage(
        data.conversationId,
        client.userId,
        dto,
      );

      // 发送确认给发送者
      client.emit('message:sent', { tempId: data.tempId, message });

      // 广播给会话中的其他用户
      client.to(`conversation:${data.conversationId}`).emit('message', message);

      // 通知不在会话房间的接收者
      const conversation = await this.messagesService.getConversation(data.conversationId, client.userId);
      if (conversation.otherUser) {
        const receiverSocketId = this.userSockets.get(conversation.otherUser.id);
        if (receiverSocketId) {
          const receiverSocket = this.server.sockets.sockets.get(receiverSocketId);
          if (receiverSocket && !receiverSocket.rooms.has(`conversation:${data.conversationId}`)) {
            receiverSocket.emit('message', message);
          }
          // 更新未读数
          const total = await this.messagesService.getUnreadCount(conversation.otherUser.id);
          const conversations = await this.messagesService.getUnreadCounts(conversation.otherUser.id);
          this.server.to(`user:${conversation.otherUser.id}`).emit('unread_count', { total, conversations });
        }
      }
    } catch (error) {
      client.emit('error', { code: 'SEND_FAILED', message: error.message });
    }
  }

  @SubscribeMessage('typing')
  async handleTyping(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ) {
    if (!client.userId) return;
    client.to(`conversation:${data.conversationId}`).emit('typing', {
      conversationId: data.conversationId,
      userId: client.userId,
    });
  }

  @SubscribeMessage('read')
  async handleRead(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string; messageId?: string },
  ) {
    if (!client.userId) return;

    await this.messagesService.markAsRead(data.conversationId, client.userId);

    // 通知对方消息已读
    client.to(`conversation:${data.conversationId}`).emit('read', {
      conversationId: data.conversationId,
      messageId: data.messageId,
      readAt: new Date().toISOString(),
    });
  }

  // 撤回消息通知
  async notifyMessageRecalled(conversationId: string, messageId: string) {
    this.server.to(`conversation:${conversationId}`).emit('message:recalled', {
      conversationId,
      messageId,
    });
  }
}
