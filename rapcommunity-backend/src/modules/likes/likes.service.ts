import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Like, LikeTargetType } from './entities/like.entity';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class LikesService {
  constructor(
    @InjectRepository(Like)
    private likesRepository: Repository<Like>,
    private dataSource: DataSource,
    private notificationsService: NotificationsService,
  ) {}

  // 点赞
  async like(userId: string, targetType: LikeTargetType, targetId: string, userName?: string): Promise<{ liked: boolean; likeCount: number }> {
    const existing = await this.likesRepository.findOne({
      where: { userId, targetType, targetId },
    });

    if (existing) {
      throw new ConflictException('已经点赞过了');
    }

    // 使用事务确保数据一致性
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 创建点赞记录
      await queryRunner.manager.save(Like, {
        userId,
        targetType,
        targetId,
      });

      // 更新目标的点赞数
      const tableName = this.getTableName(targetType);
      await queryRunner.manager.query(
        `UPDATE ${tableName} SET like_count = like_count + 1 WHERE id = $1`,
        [targetId]
      );

      // 获取目标作者ID和标题
      const targetInfo = await queryRunner.manager.query(
        `SELECT user_id, title FROM ${tableName} WHERE id = $1`,
        [targetId]
      );

      await queryRunner.commitTransaction();

      // 发送点赞通知（不通知自己）
      if (targetInfo?.[0] && targetInfo[0].user_id !== userId) {
        this.notificationsService.notifyLike({
          userId: targetInfo[0].user_id,
          senderId: userId,
          senderName: userName || '用户',
          targetType: targetType as 'post' | 'track' | 'comment',
          targetId,
          targetTitle: targetInfo[0].title,
        }).catch(err => console.error('发送点赞通知失败:', err));
      }

      const likeCount = await this.getLikeCount(targetType, targetId);
      return { liked: true, likeCount };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 取消点赞
  async unlike(userId: string, targetType: LikeTargetType, targetId: string): Promise<{ liked: boolean; likeCount: number }> {
    const existing = await this.likesRepository.findOne({
      where: { userId, targetType, targetId },
    });

    if (!existing) {
      throw new NotFoundException('未点赞');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 删除点赞记录
      await queryRunner.manager.delete(Like, { id: existing.id });

      // 更新目标的点赞数
      const tableName = this.getTableName(targetType);
      await queryRunner.manager.query(
        `UPDATE ${tableName} SET like_count = GREATEST(like_count - 1, 0) WHERE id = $1`,
        [targetId]
      );

      await queryRunner.commitTransaction();

      const likeCount = await this.getLikeCount(targetType, targetId);
      return { liked: false, likeCount };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 检查是否已点赞
  async isLiked(userId: string, targetType: LikeTargetType, targetId: string): Promise<boolean> {
    const count = await this.likesRepository.count({
      where: { userId, targetType, targetId },
    });
    return count > 0;
  }

  // 批量检查是否已点赞
  async isLikedBatch(userId: string, targetType: LikeTargetType, targetIds: string[]): Promise<Record<string, boolean>> {
    if (!targetIds.length) return {};

    const likes = await this.likesRepository.find({
      where: targetIds.map(targetId => ({ userId, targetType, targetId })),
      select: ['targetId'],
    });

    const likedSet = new Set(likes.map(l => l.targetId));
    return targetIds.reduce((acc, id) => {
      acc[id] = likedSet.has(id);
      return acc;
    }, {} as Record<string, boolean>);
  }

  // 获取点赞数
  async getLikeCount(targetType: LikeTargetType, targetId: string): Promise<number> {
    return this.likesRepository.count({
      where: { targetType, targetId },
    });
  }

  // 获取用户点赞列表
  async getUserLikes(userId: string, targetType: LikeTargetType, page = 1, limit = 20) {
    const [items, total] = await this.likesRepository.findAndCount({
      where: { userId, targetType },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total, page, limit };
  }

  private getTableName(targetType: LikeTargetType): string {
    const tableMap = {
      [LikeTargetType.POST]: 'posts',
      [LikeTargetType.TRACK]: 'tracks',
      [LikeTargetType.COMMENT]: 'comments',
    };
    return tableMap[targetType];
  }
}
