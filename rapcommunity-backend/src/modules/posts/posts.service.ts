import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Post, PostStatus } from './entities/post.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostDto } from './dto/query-post.dto';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
  ) {}

  async create(userId: string, createPostDto: CreatePostDto): Promise<Post> {
    const post = this.postsRepository.create({
      ...createPostDto,
      userId,
      lastActivityAt: new Date(),
    });
    return this.postsRepository.save(post);
  }

  async findAll(query: QueryPostDto) {
    const { page = 1, limit = 20, categoryId, sort = 'latest' } = query;
    const qb = this.postsRepository.createQueryBuilder('post')
      .leftJoinAndSelect('post.user', 'user')
      .leftJoinAndSelect('post.category', 'category')
      .where('post.deletedAt IS NULL')
      .andWhere('post.status = :status', { status: PostStatus.PUBLISHED });

    if (categoryId) {
      qb.andWhere('post.categoryId = :categoryId', { categoryId });
    }

    // 置顶帖优先
    qb.addOrderBy('post.isPinned', 'DESC');

    if (sort === 'hot') {
      qb.addOrderBy('post.likeCount', 'DESC');
    } else {
      qb.addOrderBy('post.createdAt', 'DESC');
    }

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async findOne(id: string): Promise<Post> {
    const post = await this.postsRepository.findOne({
      where: { id, deletedAt: IsNull() },
      relations: ['user', 'category'],
    });
    if (!post) throw new NotFoundException('帖子不存在');
    
    // 增加浏览量
    await this.postsRepository.increment({ id }, 'viewCount', 1);
    return post;
  }

  async update(id: string, userId: string, updatePostDto: UpdatePostDto): Promise<Post> {
    const post = await this.findOne(id);
    if (post.userId !== userId) {
      throw new ForbiddenException('无权修改此帖子');
    }
    await this.postsRepository.update(id, updatePostDto);
    return this.findOne(id);
  }

  async remove(id: string, userId: string, reason?: string): Promise<void> {
    const post = await this.findOne(id);
    if (post.userId !== userId) {
      throw new ForbiddenException('无权删除此帖子');
    }
    await this.postsRepository.update(id, {
      deletedAt: new Date(),
      deletedBy: userId,
      deleteReason: reason,
    });
  }

  async findByUser(userId: string, page = 1, limit = 20) {
    const [items, total] = await this.postsRepository.findAndCount({
      where: { userId, deletedAt: IsNull(), status: PostStatus.PUBLISHED },
      relations: ['category'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total, page, limit };
  }
}
