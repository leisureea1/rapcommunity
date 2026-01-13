import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, DataSource } from 'typeorm';
import { Comment, CommentStatus, CommentTargetType } from './entities/comment.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
    private dataSource: DataSource,
    private notificationsService: NotificationsService,
  ) {}

  async create(userId: string, createCommentDto: CreateCommentDto, userName?: string): Promise<Comment> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const comment = this.commentsRepository.create({
        ...createCommentDto,
        userId,
      });
      const saved = await queryRunner.manager.save(comment);

      let targetOwnerId: string | null = null;
      let targetTitle: string | null = null;

      // 更新目标的评论数
      if (createCommentDto.targetType && createCommentDto.targetId) {
        const tableName = createCommentDto.targetType === 'post' ? 'posts' : 'tracks';
        await queryRunner.manager.query(
          `UPDATE ${tableName} SET comment_count = comment_count + 1, last_activity_at = NOW() WHERE id = $1`,
          [createCommentDto.targetId]
        );

        // 获取目标作者信息
        const targetInfo = await queryRunner.manager.query(
          `SELECT user_id, title FROM ${tableName} WHERE id = $1`,
          [createCommentDto.targetId]
        );
        if (targetInfo?.[0]) {
          targetOwnerId = targetInfo[0].user_id;
          targetTitle = targetInfo[0].title;
        }
      }

      await queryRunner.commitTransaction();

      // 返回带作者信息的评论
      const result = await this.commentsRepository.findOne({
        where: { id: saved.id },
        relations: ['user'],
      });

      // 发送通知
      const senderName = userName || result?.user?.displayName || result?.user?.username || '用户';
      
      // 如果是回复评论
      if (createCommentDto.parentId && createCommentDto.replyToUserId) {
        // 通知被回复的用户
        if (createCommentDto.replyToUserId !== userId) {
          this.notificationsService.notifyComment({
            userId: createCommentDto.replyToUserId,
            senderId: userId,
            senderName,
            targetType: createCommentDto.targetType as 'post' | 'track',
            targetId: createCommentDto.targetId!,
            targetTitle: targetTitle || undefined,
            commentContent: createCommentDto.content,
          }).catch(err => console.error('发送回复通知失败:', err));
        }
      } else if (targetOwnerId && targetOwnerId !== userId) {
        // 通知帖子/作品作者
        this.notificationsService.notifyComment({
          userId: targetOwnerId,
          senderId: userId,
          senderName,
          targetType: createCommentDto.targetType as 'post' | 'track',
          targetId: createCommentDto.targetId!,
          targetTitle: targetTitle || undefined,
          commentContent: createCommentDto.content,
        }).catch(err => console.error('发送评论通知失败:', err));
      }

      return result!;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // 按目标获取评论 (帖子或作品)
  async findByTarget(targetType: string, targetId: string, page = 1, limit = 20) {
    const [items, total] = await this.commentsRepository.findAndCount({
      where: {
        targetType: targetType as CommentTargetType,
        targetId,
        parentId: IsNull(), // 只获取顶级评论
        deletedAt: IsNull(),
        status: CommentStatus.NORMAL,
      },
      relations: ['user', 'replyToUser'],
      order: { createdAt: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    // 获取每个顶级评论的回复
    const itemsWithReplies = await Promise.all(
      items.map(async (comment) => {
        const replies = await this.commentsRepository.find({
          where: {
            parentId: comment.id,
            deletedAt: IsNull(),
            status: CommentStatus.NORMAL,
          },
          relations: ['user', 'replyToUser'],
          order: { createdAt: 'ASC' },
          take: 3, // 默认只显示3条回复
        });

        const replyCount = await this.commentsRepository.count({
          where: {
            parentId: comment.id,
            deletedAt: IsNull(),
            status: CommentStatus.NORMAL,
          },
        });

        return { ...comment, replies, replyCount };
      })
    );

    return { items: itemsWithReplies, total, page, limit };
  }

  // 获取评论的回复列表
  async findReplies(commentId: string, page = 1, limit = 20) {
    const [items, total] = await this.commentsRepository.findAndCount({
      where: {
        parentId: commentId,
        deletedAt: IsNull(),
        status: CommentStatus.NORMAL,
      },
      relations: ['user', 'replyToUser'],
      order: { createdAt: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total, page, limit };
  }

  // 兼容旧接口
  async findByPost(postId: string, page = 1, limit = 20) {
    return this.findByTarget('post', postId, page, limit);
  }

  async findOne(id: string): Promise<Comment> {
    const comment = await this.commentsRepository.findOne({
      where: { id, deletedAt: IsNull() },
      relations: ['user'],
    });
    if (!comment) throw new NotFoundException('评论不存在');
    return comment;
  }

  async update(id: string, userId: string, content: string): Promise<Comment> {
    const comment = await this.findOne(id);
    if (comment.userId !== userId) {
      throw new ForbiddenException('无权修改此评论');
    }
    await this.commentsRepository.update(id, { content });
    return this.findOne(id);
  }

  async remove(id: string, userId: string): Promise<void> {
    const comment = await this.findOne(id);
    if (comment.userId !== userId) {
      throw new ForbiddenException('无权删除此评论');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.manager.update(Comment, id, { deletedAt: new Date() });

      // 更新目标的评论数
      if (comment.targetType && comment.targetId) {
        const tableName = comment.targetType === 'post' ? 'posts' : 'tracks';
        await queryRunner.manager.query(
          `UPDATE ${tableName} SET comment_count = GREATEST(comment_count - 1, 0) WHERE id = $1`,
          [comment.targetId]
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
}
