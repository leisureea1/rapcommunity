import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType } from './entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { QueryNotificationDto } from './dto/query-notification.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
  ) {}

  // 创建通知
  async create(dto: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationsRepository.create(dto);
    return this.notificationsRepository.save(notification);
  }

  // 批量创建通知 (如系统通知)
  async createMany(dtos: CreateNotificationDto[]): Promise<Notification[]> {
    const notifications = this.notificationsRepository.create(dtos);
    return this.notificationsRepository.save(notifications);
  }

  // 获取通知列表
  async findAll(userId: string, query: QueryNotificationDto) {
    const { type, isRead, page = 1, limit = 20 } = query;

    const qb = this.notificationsRepository
      .createQueryBuilder('notification')
      .leftJoinAndSelect('notification.sender', 'sender')
      .where('notification.userId = :userId', { userId });

    if (type) {
      qb.andWhere('notification.type = :type', { type });
    }

    if (isRead !== undefined) {
      qb.andWhere('notification.isRead = :isRead', { isRead });
    }

    const [items, total] = await qb
      .orderBy('notification.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      items: items.map(n => this.formatNotification(n)),
      total,
      page,
      limit,
    };
  }

  // 获取未读数量
  async getUnreadCount(userId: string): Promise<{ total: number; byType: Record<string, number> }> {
    const result = await this.notificationsRepository
      .createQueryBuilder('notification')
      .select('notification.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .where('notification.userId = :userId', { userId })
      .andWhere('notification.isRead = false')
      .groupBy('notification.type')
      .getRawMany();

    const byType: Record<string, number> = {};
    let total = 0;

    result.forEach(r => {
      const count = parseInt(r.count, 10);
      byType[r.type] = count;
      total += count;
    });

    return { total, byType };
  }

  // 标记单条已读
  async markAsRead(notificationId: string, userId: string): Promise<void> {
    const result = await this.notificationsRepository.update(
      { id: notificationId, userId },
      { isRead: true },
    );

    if (result.affected === 0) {
      throw new NotFoundException('通知不存在');
    }
  }

  // 标记全部已读
  async markAllAsRead(userId: string, type?: NotificationType): Promise<{ affected: number }> {
    const qb = this.notificationsRepository
      .createQueryBuilder()
      .update(Notification)
      .set({ isRead: true })
      .where('user_id = :userId', { userId })
      .andWhere('is_read = false');

    if (type) {
      qb.andWhere('type = :type', { type });
    }

    const result = await qb.execute();
    return { affected: result.affected || 0 };
  }

  // 删除通知
  async remove(notificationId: string, userId: string): Promise<void> {
    const result = await this.notificationsRepository.delete({
      id: notificationId,
      userId,
    });

    if (result.affected === 0) {
      throw new NotFoundException('通知不存在');
    }
  }

  // 清空所有通知
  async clearAll(userId: string, type?: NotificationType): Promise<{ affected: number }> {
    const qb = this.notificationsRepository
      .createQueryBuilder()
      .delete()
      .from(Notification)
      .where('user_id = :userId', { userId });

    if (type) {
      qb.andWhere('type = :type', { type });
    }

    const result = await qb.execute();
    return { affected: result.affected || 0 };
  }

  // 格式化通知
  private formatNotification(notification: Notification) {
    return {
      id: notification.id,
      type: notification.type,
      title: notification.title,
      content: notification.content,
      targetType: notification.targetType,
      targetId: notification.targetId,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
      sender: notification.sender ? {
        id: notification.sender.id,
        username: notification.sender.username,
        nickname: notification.sender.displayName,
        avatar: notification.sender.avatar,
      } : null,
    };
  }

  // ========== 便捷方法：创建各类通知 ==========

  // 点赞通知
  async notifyLike(params: {
    userId: string;
    senderId: string;
    senderName: string;
    targetType: 'post' | 'track' | 'comment';
    targetId: string;
    targetTitle?: string;
  }) {
    const typeNames = { post: '帖子', track: '作品', comment: '评论' };
    return this.create({
      userId: params.userId,
      type: NotificationType.LIKE,
      title: '收到点赞',
      content: `${params.senderName} 赞了你的${typeNames[params.targetType]}${params.targetTitle ? `「${params.targetTitle}」` : ''}`,
      senderId: params.senderId,
      targetType: params.targetType,
      targetId: params.targetId,
    });
  }

  // 评论通知
  async notifyComment(params: {
    userId: string;
    senderId: string;
    senderName: string;
    targetType: 'post' | 'track';
    targetId: string;
    targetTitle?: string;
    commentContent: string;
  }) {
    const typeNames = { post: '帖子', track: '作品' };
    const preview = params.commentContent.length > 50 
      ? params.commentContent.slice(0, 50) + '...' 
      : params.commentContent;
    
    return this.create({
      userId: params.userId,
      type: NotificationType.COMMENT,
      title: '收到评论',
      content: `${params.senderName} 评论了你的${typeNames[params.targetType]}${params.targetTitle ? `「${params.targetTitle}」` : ''}：${preview}`,
      senderId: params.senderId,
      targetType: params.targetType,
      targetId: params.targetId,
    });
  }

  // 关注通知
  async notifyFollow(params: {
    userId: string;
    senderId: string;
    senderName: string;
  }) {
    return this.create({
      userId: params.userId,
      type: NotificationType.FOLLOW,
      title: '新粉丝',
      content: `${params.senderName} 关注了你`,
      senderId: params.senderId,
      targetType: 'user',
      targetId: params.senderId,
    });
  }

  // @提及通知
  async notifyMention(params: {
    userId: string;
    senderId: string;
    senderName: string;
    targetType: 'post' | 'track' | 'comment';
    targetId: string;
    content: string;
  }) {
    const preview = params.content.length > 50 
      ? params.content.slice(0, 50) + '...' 
      : params.content;

    return this.create({
      userId: params.userId,
      type: NotificationType.MENTION,
      title: '有人@了你',
      content: `${params.senderName} 在${params.targetType === 'comment' ? '评论' : '内容'}中提到了你：${preview}`,
      senderId: params.senderId,
      targetType: params.targetType,
      targetId: params.targetId,
    });
  }

  // 系统通知
  async notifySystem(params: {
    userId: string;
    title: string;
    content: string;
    targetType?: string;
    targetId?: string;
  }) {
    return this.create({
      userId: params.userId,
      type: NotificationType.SYSTEM,
      title: params.title,
      content: params.content,
      targetType: params.targetType,
      targetId: params.targetId,
    });
  }

  // 批量发送系统通知
  async broadcastSystem(params: {
    userIds: string[];
    title: string;
    content: string;
  }) {
    const dtos = params.userIds.map(userId => ({
      userId,
      type: NotificationType.SYSTEM,
      title: params.title,
      content: params.content,
    }));
    return this.createMany(dtos);
  }
}
