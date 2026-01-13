import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { ConversationParticipant } from './entities/conversation-participant.entity';
import { Message, MessageType } from './entities/message.entity';
import { SendMessageDto } from './dto/send-message.dto';
import { BlocksService } from '../blocks/blocks.service';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Conversation)
    private conversationsRepository: Repository<Conversation>,
    @InjectRepository(ConversationParticipant)
    private participantsRepository: Repository<ConversationParticipant>,
    @InjectRepository(Message)
    private messagesRepository: Repository<Message>,
    private blocksService: BlocksService,
    private dataSource: DataSource,
  ) {}

  // 获取或创建会话
  async getOrCreateConversation(userId: string, targetUserId: string): Promise<Conversation> {
    if (userId === targetUserId) {
      throw new BadRequestException('不能和自己对话');
    }

    // 检查是否被对方屏蔽
    const isBlocked = await this.blocksService.isBlocked(targetUserId, userId);
    if (isBlocked) {
      throw new ForbiddenException('无法发送消息');
    }

    // 查找现有会话
    const existingConversation = await this.findConversationBetweenUsers(userId, targetUserId);
    if (existingConversation) {
      // 恢复已删除的会话
      await this.participantsRepository.update(
        { conversationId: existingConversation.id, userId, isDeleted: true },
        { isDeleted: false }
      );
      return existingConversation;
    }

    // 创建新会话
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const conversation = queryRunner.manager.create(Conversation, {});
      const savedConversation = await queryRunner.manager.save(conversation);

      await queryRunner.manager.save(ConversationParticipant, [
        { conversationId: savedConversation.id, userId },
        { conversationId: savedConversation.id, userId: targetUserId },
      ]);

      await queryRunner.commitTransaction();

      return this.getConversation(savedConversation.id, userId);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 查找两个用户之间的会话
  private async findConversationBetweenUsers(userId1: string, userId2: string): Promise<Conversation | null> {
    const result = await this.participantsRepository
      .createQueryBuilder('p1')
      .innerJoin('conversation_participants', 'p2', 'p1.conversation_id = p2.conversation_id')
      .where('p1.user_id = :userId1 AND p2.user_id = :userId2', { userId1, userId2 })
      .select('p1.conversation_id', 'conversationId')
      .getRawOne();

    if (!result) return null;

    return this.conversationsRepository.findOne({
      where: { id: result.conversationId },
      relations: ['participants', 'participants.user'],
    });
  }

  // 获取会话详情
  async getConversation(conversationId: string, userId: string): Promise<any> {
    const participant = await this.participantsRepository.findOne({
      where: { conversationId, userId },
    });

    if (!participant) {
      throw new NotFoundException('会话不存在');
    }

    const conversation = await this.conversationsRepository.findOne({
      where: { id: conversationId },
      relations: ['participants', 'participants.user'],
    });

    if (!conversation) {
      throw new NotFoundException('会话不存在');
    }

    // 获取最后一条消息
    const lastMessage = await this.messagesRepository.findOne({
      where: { conversationId },
      order: { createdAt: 'DESC' },
    });

    // 获取对方用户信息
    const otherParticipant = conversation.participants.find(p => p.userId !== userId);

    return {
      id: conversation.id,
      otherUser: otherParticipant ? {
        id: otherParticipant.user.id,
        username: otherParticipant.user.username,
        nickname: otherParticipant.user.displayName,
        avatar: otherParticipant.user.avatar,
      } : null,
      lastMessage: lastMessage ? {
        id: lastMessage.id,
        content: lastMessage.isRecalled ? '[消息已撤回]' : lastMessage.content,
        messageType: lastMessage.messageType,
        senderId: lastMessage.senderId,
        createdAt: lastMessage.createdAt,
      } : null,
      unreadCount: participant.unreadCount,
      updatedAt: conversation.updatedAt,
    };
  }

  // 获取会话列表
  async getConversations(userId: string, page = 1, limit = 20) {
    const participants = await this.participantsRepository.find({
      where: { userId, isDeleted: false },
      relations: ['conversation'],
      order: { conversation: { updatedAt: 'DESC' } },
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await this.participantsRepository.count({
      where: { userId, isDeleted: false },
    });

    const items = await Promise.all(
      participants.map(p => this.getConversation(p.conversationId, userId))
    );

    return { items, total, page, limit };
  }

  // 发送消息
  async sendMessage(
    conversationId: string,
    senderId: string,
    dto: SendMessageDto,
  ): Promise<Message> {
    // 验证用户是会话参与者
    const participant = await this.participantsRepository.findOne({
      where: { conversationId, userId: senderId },
    });

    if (!participant) {
      throw new ForbiddenException('无权发送消息');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 创建消息
      const message = await queryRunner.manager.save(Message, {
        conversationId,
        senderId,
        content: dto.content,
        messageType: dto.messageType || MessageType.TEXT,
      });

      // 更新会话时间
      await queryRunner.manager.update(Conversation, conversationId, {
        updatedAt: new Date(),
      });

      // 增加其他参与者的未读数
      await queryRunner.manager
        .createQueryBuilder()
        .update(ConversationParticipant)
        .set({ unreadCount: () => 'unread_count + 1' })
        .where('conversation_id = :conversationId AND user_id != :senderId', {
          conversationId,
          senderId,
        })
        .execute();

      // 恢复对方已删除的会话
      await queryRunner.manager.update(
        ConversationParticipant,
        { conversationId, isDeleted: true },
        { isDeleted: false }
      );

      await queryRunner.commitTransaction();

      // 返回带发送者信息的消息
      return this.messagesRepository.findOne({
        where: { id: message.id },
        relations: ['sender'],
      }) as Promise<Message>;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 获取历史消息
  async getMessages(conversationId: string, userId: string, cursor?: string, limit = 20) {
    // 验证用户是会话参与者
    const participant = await this.participantsRepository.findOne({
      where: { conversationId, userId },
    });

    if (!participant) {
      throw new ForbiddenException('无权查看消息');
    }

    const qb = this.messagesRepository
      .createQueryBuilder('message')
      .leftJoinAndSelect('message.sender', 'sender')
      .where('message.conversationId = :conversationId', { conversationId });

    if (cursor) {
      const cursorMessage = await this.messagesRepository.findOne({ where: { id: cursor } });
      if (cursorMessage) {
        qb.andWhere('message.createdAt < :cursorTime', { cursorTime: cursorMessage.createdAt });
      }
    }

    const messages = await qb
      .orderBy('message.createdAt', 'DESC')
      .take(limit + 1)
      .getMany();

    const hasMore = messages.length > limit;
    const items = messages.slice(0, limit).reverse();

    return {
      items: items.map(m => ({
        id: m.id,
        content: m.isRecalled ? '[消息已撤回]' : m.content,
        messageType: m.messageType,
        isRecalled: m.isRecalled,
        senderId: m.senderId,
        sender: m.sender ? {
          id: m.sender.id,
          username: m.sender.username,
          nickname: m.sender.displayName,
          avatar: m.sender.avatar,
        } : null,
        createdAt: m.createdAt,
      })),
      hasMore,
      nextCursor: hasMore ? items[0]?.id : null,
    };
  }

  // 标记会话已读
  async markAsRead(conversationId: string, userId: string): Promise<void> {
    await this.participantsRepository.update(
      { conversationId, userId },
      { unreadCount: 0, lastReadAt: new Date() }
    );
  }

  // 撤回消息
  async recallMessage(messageId: string, userId: string): Promise<Message> {
    const message = await this.messagesRepository.findOne({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('消息不存在');
    }

    if (message.senderId !== userId) {
      throw new ForbiddenException('只能撤回自己的消息');
    }

    // 检查是否在2分钟内
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    if (message.createdAt < twoMinutesAgo) {
      throw new BadRequestException('只能撤回2分钟内的消息');
    }

    message.isRecalled = true;
    return this.messagesRepository.save(message);
  }

  // 删除会话 (仅自己侧)
  async deleteConversation(conversationId: string, userId: string): Promise<void> {
    const result = await this.participantsRepository.update(
      { conversationId, userId },
      { isDeleted: true, unreadCount: 0 }
    );

    if (result.affected === 0) {
      throw new NotFoundException('会话不存在');
    }
  }

  // 获取未读消息总数
  async getUnreadCount(userId: string): Promise<number> {
    const result = await this.participantsRepository
      .createQueryBuilder('p')
      .select('SUM(p.unread_count)', 'total')
      .where('p.user_id = :userId AND p.is_deleted = false', { userId })
      .getRawOne();

    return parseInt(result?.total || '0', 10);
  }

  // 获取各会话未读数
  async getUnreadCounts(userId: string): Promise<Record<string, number>> {
    const participants = await this.participantsRepository.find({
      where: { userId, isDeleted: false },
      select: ['conversationId', 'unreadCount'],
    });

    return participants.reduce((acc, p) => {
      if (p.unreadCount > 0) {
        acc[p.conversationId] = p.unreadCount;
      }
      return acc;
    }, {} as Record<string, number>);
  }
}
