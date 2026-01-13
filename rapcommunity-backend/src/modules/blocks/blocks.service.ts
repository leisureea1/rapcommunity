import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserBlock } from './entities/user-block.entity';

@Injectable()
export class BlocksService {
  constructor(
    @InjectRepository(UserBlock)
    private blocksRepository: Repository<UserBlock>,
  ) {}

  // 屏蔽用户
  async block(userId: string, blockedUserId: string): Promise<{ blocked: boolean }> {
    if (userId === blockedUserId) {
      throw new BadRequestException('不能屏蔽自己');
    }

    const existing = await this.blocksRepository.findOne({
      where: { userId, blockedUserId },
    });

    if (existing) {
      throw new ConflictException('已经屏蔽了该用户');
    }

    await this.blocksRepository.save({ userId, blockedUserId });
    return { blocked: true };
  }

  // 取消屏蔽
  async unblock(userId: string, blockedUserId: string): Promise<{ blocked: boolean }> {
    const result = await this.blocksRepository.delete({ userId, blockedUserId });

    if (result.affected === 0) {
      throw new NotFoundException('未屏蔽该用户');
    }

    return { blocked: false };
  }

  // 检查是否已屏蔽
  async isBlocked(userId: string, blockedUserId: string): Promise<boolean> {
    const count = await this.blocksRepository.count({
      where: { userId, blockedUserId },
    });
    return count > 0;
  }

  // 获取屏蔽列表
  async getBlockedUsers(userId: string, page = 1, limit = 20) {
    const [items, total] = await this.blocksRepository.findAndCount({
      where: { userId },
      relations: ['blockedUser'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items: items.map(b => ({
        id: b.blockedUser.id,
        username: b.blockedUser.username,
        nickname: b.blockedUser.displayName,
        avatar: b.blockedUser.avatar,
        blockedAt: b.createdAt,
      })),
      total,
      page,
      limit,
    };
  }

  // 获取屏蔽我的用户ID列表 (用于过滤内容)
  async getBlockedByUserIds(userId: string): Promise<string[]> {
    const blocks = await this.blocksRepository.find({
      where: { blockedUserId: userId },
      select: ['userId'],
    });
    return blocks.map(b => b.userId);
  }
}
