import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite, FavoriteTargetType } from './entities/favorite.entity';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private favoritesRepository: Repository<Favorite>,
  ) {}

  // 收藏
  async favorite(userId: string, targetType: FavoriteTargetType, targetId: string): Promise<{ favorited: boolean }> {
    const existing = await this.favoritesRepository.findOne({
      where: { userId, targetType, targetId },
    });

    if (existing) {
      throw new ConflictException('已经收藏过了');
    }

    await this.favoritesRepository.save({
      userId,
      targetType,
      targetId,
    });

    return { favorited: true };
  }

  // 取消收藏
  async unfavorite(userId: string, targetType: FavoriteTargetType, targetId: string): Promise<{ favorited: boolean }> {
    const result = await this.favoritesRepository.delete({
      userId,
      targetType,
      targetId,
    });

    if (result.affected === 0) {
      throw new NotFoundException('未收藏');
    }

    return { favorited: false };
  }

  // 检查是否已收藏
  async isFavorited(userId: string, targetType: FavoriteTargetType, targetId: string): Promise<boolean> {
    const count = await this.favoritesRepository.count({
      where: { userId, targetType, targetId },
    });
    return count > 0;
  }

  // 批量检查是否已收藏
  async isFavoritedBatch(userId: string, targetType: FavoriteTargetType, targetIds: string[]): Promise<Record<string, boolean>> {
    if (!targetIds.length) return {};

    const favorites = await this.favoritesRepository.find({
      where: targetIds.map(targetId => ({ userId, targetType, targetId })),
      select: ['targetId'],
    });

    const favoritedSet = new Set(favorites.map(f => f.targetId));
    return targetIds.reduce((acc, id) => {
      acc[id] = favoritedSet.has(id);
      return acc;
    }, {} as Record<string, boolean>);
  }

  // 获取收藏数
  async getFavoriteCount(targetType: FavoriteTargetType, targetId: string): Promise<number> {
    return this.favoritesRepository.count({
      where: { targetType, targetId },
    });
  }

  // 获取用户收藏列表
  async getUserFavorites(userId: string, targetType: FavoriteTargetType, page = 1, limit = 20) {
    const [items, total] = await this.favoritesRepository.findAndCount({
      where: { userId, targetType },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total, page, limit };
  }
}
