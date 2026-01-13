import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalAuthGuard } from '../auth/guards/optional-auth.guard';
import { LikesService } from '../likes/likes.service';
import { LikeTargetType } from '../likes/entities/like.entity';

@ApiTags('评论')
@Controller('comments')
export class CommentsController {
  constructor(
    private commentsService: CommentsService,
    private likesService: LikesService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '发表评论' })
  create(@Request() req, @Body() createCommentDto: CreateCommentDto) {
    return this.commentsService.create(req.user.id, createCommentDto, req.user.username);
  }

  @Get('post/:postId')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取帖子评论' })
  async findByPost(
    @Request() req,
    @Param('postId') postId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const result = await this.commentsService.findByPost(postId, page, limit);
    
    if (req.user && result.items.length) {
      const commentIds = result.items.map(c => c.id);
      const likedMap = await this.likesService.isLikedBatch(
        req.user.id,
        LikeTargetType.COMMENT,
        commentIds
      );
      
      result.items = result.items.map(comment => ({
        ...comment,
        isLiked: likedMap[comment.id] || false,
      })) as any;
    }
    
    return result;
  }

  @Get(':id/replies')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取评论的回复列表' })
  async findReplies(
    @Request() req,
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const result = await this.commentsService.findReplies(id, page, limit);
    
    if (req.user && result.items.length) {
      const commentIds = result.items.map(c => c.id);
      const likedMap = await this.likesService.isLikedBatch(
        req.user.id,
        LikeTargetType.COMMENT,
        commentIds
      );
      
      result.items = result.items.map(comment => ({
        ...comment,
        isLiked: likedMap[comment.id] || false,
      })) as any;
    }
    
    return result;
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '编辑评论' })
  update(
    @Param('id') id: string,
    @Request() req,
    @Body('content') content: string,
  ) {
    return this.commentsService.update(id, req.user.id, content);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除评论' })
  remove(@Param('id') id: string, @Request() req) {
    return this.commentsService.remove(id, req.user.id);
  }

  @Post(':id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '点赞评论' })
  async like(@Request() req, @Param('id') id: string) {
    await this.commentsService.findOne(id);
    return this.likesService.like(req.user.id, LikeTargetType.COMMENT, id, req.user.username);
  }

  @Delete(':id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '取消点赞' })
  async unlike(@Request() req, @Param('id') id: string) {
    return this.likesService.unlike(req.user.id, LikeTargetType.COMMENT, id);
  }

  @Post(':id/reply')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '回复评论' })
  async reply(
    @Request() req,
    @Param('id') id: string,
    @Body() createCommentDto: CreateCommentDto,
  ) {
    const parentComment = await this.commentsService.findOne(id);
    return this.commentsService.create(req.user.id, {
      ...createCommentDto,
      targetType: parentComment.targetType as any,
      targetId: parentComment.targetId,
      parentId: parentComment.parentId || id,
      replyToUserId: parentComment.userId,
    }, req.user.username);
  }
}
