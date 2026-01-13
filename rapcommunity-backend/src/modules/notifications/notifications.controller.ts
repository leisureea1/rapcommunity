import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Query,
  UseGuards,
  Request,
  ParseUUIDPipe,
  Body,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { NotificationsService } from './notifications.service';
import { QueryNotificationDto } from './dto/query-notification.dto';
import { NotificationType } from './entities/notification.entity';

@ApiTags('通知')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: '获取通知列表' })
  async findAll(@Request() req, @Query() query: QueryNotificationDto) {
    return this.notificationsService.findAll(req.user.id, query);
  }

  @Get('unread-count')
  @ApiOperation({ summary: '获取未读数量' })
  async getUnreadCount(@Request() req) {
    return this.notificationsService.getUnreadCount(req.user.id);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: '标记单条已读' })
  async markAsRead(
    @Request() req,
    @Param('id', ParseUUIDPipe) notificationId: string,
  ) {
    await this.notificationsService.markAsRead(notificationId, req.user.id);
    return { message: '已标记为已读' };
  }

  @Patch('read-all')
  @ApiOperation({ summary: '全部标记已读' })
  @ApiQuery({ name: 'type', enum: NotificationType, required: false })
  async markAllAsRead(
    @Request() req,
    @Query('type') type?: NotificationType,
  ) {
    const result = await this.notificationsService.markAllAsRead(req.user.id, type);
    return { message: '已全部标记为已读', ...result };
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除通知' })
  async remove(
    @Request() req,
    @Param('id', ParseUUIDPipe) notificationId: string,
  ) {
    await this.notificationsService.remove(notificationId, req.user.id);
    return { message: '通知已删除' };
  }

  @Delete()
  @ApiOperation({ summary: '清空所有通知' })
  @ApiQuery({ name: 'type', enum: NotificationType, required: false })
  async clearAll(
    @Request() req,
    @Query('type') type?: NotificationType,
  ) {
    const result = await this.notificationsService.clearAll(req.user.id, type);
    return { message: '通知已清空', ...result };
  }
}
