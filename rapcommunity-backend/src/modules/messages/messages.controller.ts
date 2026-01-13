import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MessagesService } from './messages.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';

@ApiTags('私信')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('conversations')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  @ApiOperation({ summary: '获取会话列表' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getConversations(
    @Request() req,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.messagesService.getConversations(req.user.id, +page, +limit);
  }

  @Post()
  @ApiOperation({ summary: '创建/获取会话' })
  async createConversation(
    @Request() req,
    @Body() dto: CreateConversationDto,
  ) {
    return this.messagesService.getOrCreateConversation(req.user.id, dto.userId);
  }

  @Get('unread')
  @ApiOperation({ summary: '获取未读消息数' })
  async getUnreadCount(@Request() req) {
    const total = await this.messagesService.getUnreadCount(req.user.id);
    const conversations = await this.messagesService.getUnreadCounts(req.user.id);
    return { total, conversations };
  }

  @Get(':id')
  @ApiOperation({ summary: '获取会话详情' })
  async getConversation(
    @Request() req,
    @Param('id', ParseUUIDPipe) conversationId: string,
  ) {
    return this.messagesService.getConversation(conversationId, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除会话 (仅自己侧)' })
  async deleteConversation(
    @Request() req,
    @Param('id', ParseUUIDPipe) conversationId: string,
  ) {
    await this.messagesService.deleteConversation(conversationId, req.user.id);
    return { message: '会话已删除' };
  }

  @Get(':id/messages')
  @ApiOperation({ summary: '获取历史消息 (游标分页)' })
  @ApiQuery({ name: 'cursor', required: false, description: '游标 (消息ID)' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getMessages(
    @Request() req,
    @Param('id', ParseUUIDPipe) conversationId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit = 20,
  ) {
    return this.messagesService.getMessages(conversationId, req.user.id, cursor, +limit);
  }

  @Post(':id/messages')
  @ApiOperation({ summary: '发送消息 (REST备用)' })
  async sendMessage(
    @Request() req,
    @Param('id', ParseUUIDPipe) conversationId: string,
    @Body() dto: SendMessageDto,
  ) {
    return this.messagesService.sendMessage(conversationId, req.user.id, dto);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: '标记会话已读' })
  async markAsRead(
    @Request() req,
    @Param('id', ParseUUIDPipe) conversationId: string,
  ) {
    await this.messagesService.markAsRead(conversationId, req.user.id);
    return { message: '已标记为已读' };
  }

  @Post(':id/messages/:msgId/recall')
  @ApiOperation({ summary: '撤回消息' })
  async recallMessage(
    @Request() req,
    @Param('id', ParseUUIDPipe) conversationId: string,
    @Param('msgId', ParseUUIDPipe) messageId: string,
  ) {
    return this.messagesService.recallMessage(messageId, req.user.id);
  }
}
