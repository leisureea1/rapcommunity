import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, DataSource } from 'typeorm';
import { Track } from './entities/track.entity';
import { CreateTrackDto } from './dto/create-track.dto';
import { UpdateTrackDto } from './dto/update-track.dto';
import { QueryTrackDto } from './dto/query-track.dto';

@Injectable()
export class TracksService {
  constructor(
    @InjectRepository(Track)
    private tracksRepository: Repository<Track>,
    private dataSource: DataSource,
  ) {}

  async create(userId: string, createTrackDto: CreateTrackDto): Promise<Track> {
    const track = this.tracksRepository.create({
      ...createTrackDto,
      userId,
      status: 'published',
    });
    const saved = await this.tracksRepository.save(track);
    return this.findOne(saved.id);
  }

  async findAll(query: QueryTrackDto) {
    const { page = 1, limit = 20, sort = 'latest', tag, keyword } = query;
    
    const qb = this.tracksRepository.createQueryBuilder('track')
      .leftJoinAndSelect('track.user', 'user')
      .where('track.deletedAt IS NULL')
      .andWhere('track.status = :status', { status: 'published' })
      .andWhere('track.visibility = :visibility', { visibility: 'public' });

    // 标签筛选 (需要从 track_tags 表查询)
    // if (tag) {
    //   qb.andWhere('track.tags LIKE :tag', { tag: `%${tag}%` });
    // }

    // 关键词搜索
    if (keyword) {
      qb.andWhere('(track.title ILIKE :keyword OR track.description ILIKE :keyword)', {
        keyword: `%${keyword}%`,
      });
    }

    // 排序
    switch (sort) {
      case 'popular':
        qb.orderBy('track.likeCount', 'DESC');
        break;
      case 'plays':
        qb.orderBy('track.playCount', 'DESC');
        break;
      default:
        qb.orderBy('track.createdAt', 'DESC');
    }

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async findRecommended(limit = 10): Promise<Track[]> {
    return this.tracksRepository.find({
      where: {
        deletedAt: IsNull(),
        status: 'published',
        visibility: 'public',
        isRecommended: true,
      },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async findByUser(userId: string, page = 1, limit = 20, includePrivate = false) {
    const qb = this.tracksRepository.createQueryBuilder('track')
      .leftJoinAndSelect('track.user', 'user')
      .where('track.userId = :userId', { userId })
      .andWhere('track.deletedAt IS NULL');

    if (!includePrivate) {
      qb.andWhere('track.visibility = :visibility', { visibility: 'public' });
    }

    const [items, total] = await qb
      .orderBy('track.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async findOne(id: string): Promise<Track> {
    const track = await this.tracksRepository.findOne({
      where: { id, deletedAt: IsNull() },
      relations: ['user'],
    });
    if (!track) throw new NotFoundException('作品不存在');
    return track;
  }

  async update(id: string, userId: string, updateTrackDto: UpdateTrackDto): Promise<Track> {
    const track = await this.findOne(id);
    if (track.userId !== userId) {
      throw new ForbiddenException('无权修改此作品');
    }
    await this.tracksRepository.update(id, updateTrackDto);
    return this.findOne(id);
  }

  async remove(id: string, userId: string, reason?: string): Promise<void> {
    const track = await this.findOne(id);
    if (track.userId !== userId) {
      throw new ForbiddenException('无权删除此作品');
    }
    await this.tracksRepository.update(id, {
      deletedAt: new Date(),
      deletedBy: userId,
      deleteReason: reason,
    });
  }

  async incrementPlayCount(id: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 增加作品播放量
      await queryRunner.manager.increment(Track, { id }, 'playCount', 1);

      // 增加作者的总播放量
      const track = await queryRunner.manager.findOne(Track, { where: { id } });
      if (track) {
        await queryRunner.manager.query(
          'UPDATE users SET total_plays = total_plays + 1 WHERE id = $1',
          [track.userId]
        );
      }

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 获取热门作品
  async findTrending(limit = 10): Promise<Track[]> {
    return this.tracksRepository
      .createQueryBuilder('track')
      .leftJoinAndSelect('track.user', 'user')
      .where('track.deletedAt IS NULL')
      .andWhere('track.status = :status', { status: 'published' })
      .andWhere('track.visibility = :visibility', { visibility: 'public' })
      .andWhere('track.createdAt > :date', {
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      })
      .orderBy('track.playCount', 'DESC')
      .take(limit)
      .getMany();
  }
}
