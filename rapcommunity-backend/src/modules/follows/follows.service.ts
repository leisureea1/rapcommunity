import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Follow } from './entities/follow.entity';
import { User } from '../users/entities/user.entity';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class FollowsService {
  constructor(
    @InjectRepository(Follow)
    private followsRepository: Repository<Follow>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private dataSource: DataSource,
    private notificationsService: NotificationsService,
  ) {}

  // 关注用户
  async follow(followerId: string, followingId: string): Promise<{ following: boolean; followerCount: number }> {
    if (followerId === followingId) {
      throw new BadRequestException('不能关注自己');
    }

    // 检查目标用户是否存在
    const targetUser = await this.usersRepository.findOne({ where: { id: followingId } });
    if (!targetUser) {
      throw new NotFoundException('用户不存在');
    }

    const existing = await this.followsRepository.findOne({
      where: { followerId, followingId },
    });

    if (existing) {
      throw new ConflictException('已经关注了该用户');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 创建关注记录
      await queryRunner.manager.save(Follow, { followerId, followingId });

      // 更新关注者的 following_count
      await queryRunner.manager.query(
        'UPDATE users SET following_count = following_count + 1 WHERE id = $1',
        [followerId]
      );

      // 更新被关注者的 followers_count
      await queryRunner.manager.query(
        'UPDATE users SET followers_count = followers_count + 1 WHERE id = $1',
        [followingId]
      );

      await queryRunner.commitTransaction();

      // 发送关注通知
      const follower = await this.usersRepository.findOne({ where: { id: followerId } });
      if (follower) {
        this.notificationsService.notifyFollow({
          userId: followingId,
          senderId: followerId,
          senderName: follower.displayName || follower.username,
        }).catch(err => console.error('发送关注通知失败:', err));
      }

      const updatedUser = await this.usersRepository.findOne({ where: { id: followingId } });
      return { following: true, followerCount: updatedUser?.followerCount || 0 };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 取消关注
  async unfollow(followerId: string, followingId: string): Promise<{ following: boolean; followerCount: number }> {
    const existing = await this.followsRepository.findOne({
      where: { followerId, followingId },
    });

    if (!existing) {
      throw new NotFoundException('未关注该用户');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 删除关注记录
      await queryRunner.manager.delete(Follow, { id: existing.id });

      // 更新关注者的 following_count
      await queryRunner.manager.query(
        'UPDATE users SET following_count = GREATEST(following_count - 1, 0) WHERE id = $1',
        [followerId]
      );

      // 更新被关注者的 followers_count
      await queryRunner.manager.query(
        'UPDATE users SET followers_count = GREATEST(followers_count - 1, 0) WHERE id = $1',
        [followingId]
      );

      await queryRunner.commitTransaction();

      const updatedUser = await this.usersRepository.findOne({ where: { id: followingId } });
      return { following: false, followerCount: updatedUser?.followerCount || 0 };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 检查是否已关注
  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const count = await this.followsRepository.count({
      where: { followerId, followingId },
    });
    return count > 0;
  }

  // 批量检查是否已关注
  async isFollowingBatch(followerId: string, followingIds: string[]): Promise<Record<string, boolean>> {
    if (!followingIds.length) return {};

    const follows = await this.followsRepository.find({
      where: followingIds.map(followingId => ({ followerId, followingId })),
      select: ['followingId'],
    });

    const followingSet = new Set(follows.map(f => f.followingId));
    return followingIds.reduce((acc, id) => {
      acc[id] = followingSet.has(id);
      return acc;
    }, {} as Record<string, boolean>);
  }

  // 获取粉丝列表
  async getFollowers(userId: string, page = 1, limit = 20) {
    const [items, total] = await this.followsRepository.findAndCount({
      where: { followingId: userId },
      relations: ['follower'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items: items.map(f => ({
        id: f.follower.id,
        username: f.follower.username,
        nickname: f.follower.displayName,
        avatar: f.follower.avatar,
        bio: f.follower.bio,
        isVerified: f.follower.isVerified,
        followedAt: f.createdAt,
      })),
      total,
      page,
      limit,
    };
  }

  // 获取关注列表
  async getFollowing(userId: string, page = 1, limit = 20) {
    const [items, total] = await this.followsRepository.findAndCount({
      where: { followerId: userId },
      relations: ['following'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items: items.map(f => ({
        id: f.following.id,
        username: f.following.username,
        nickname: f.following.displayName,
        avatar: f.following.avatar,
        bio: f.following.bio,
        isVerified: f.following.isVerified,
        followedAt: f.createdAt,
      })),
      total,
      page,
      limit,
    };
  }

  // 获取互相关注的用户
  async getMutualFollows(userId: string, page = 1, limit = 20) {
    const result = await this.followsRepository
      .createQueryBuilder('f1')
      .innerJoin('follows', 'f2', 'f1.follower_id = f2.following_id AND f1.following_id = f2.follower_id')
      .innerJoinAndSelect('f1.following', 'user')
      .where('f1.follower_id = :userId', { userId })
      .orderBy('f1.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const [items, total] = result;

    return {
      items: items.map(f => ({
        id: f.following.id,
        username: f.following.username,
        nickname: f.following.displayName,
        avatar: f.following.avatar,
        bio: f.following.bio,
        isVerified: f.following.isVerified,
      })),
      total,
      page,
      limit,
    };
  }
}
