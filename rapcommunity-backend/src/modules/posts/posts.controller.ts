import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { QueryPostDto } from './dto/query-post.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalAuthGuard } from '../auth/guards/optional-auth.guard';
import { LikesService } from '../likes/likes.service';
import { FavoritesService } from '../favorites/favorites.service';
import { CommentsService } from '../comments/comments.service';
import { CreateCommentDto } from '../comments/dto/create-comment.dto';
import { LikeTargetType } from '../likes/entities/like.entity';
import { FavoriteTargetType } from '../favorites/entities/favorite.entity';
import { CommentTargetType } from '../comments/entities/comment.entity';

@ApiTags('帖子')
@Controller('posts')
export class PostsController {
  constructor(
    private postsService: PostsService,
    private likesService: LikesService,
    private favoritesService: FavoritesService,
    private commentsService: CommentsService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '发布帖子' })
  create(@Request() req, @Body() createPostDto: CreatePostDto) {
    return this.postsService.create(req.user.id, createPostDto);
  }

  @Get()
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取帖子列表' })
  async findAll(@Request() req, @Query() query: QueryPostDto) {
    const result = await this.postsService.findAll(query);
    
    // 如果用户已登录，附加点赞/收藏状态
    if (req.user) {
      const postIds = result.items.map(p => p.id);
      const [likedMap, favoritedMap] = await Promise.all([
        this.likesService.isLikedBatch(req.user.id, LikeTargetType.POST, postIds),
        this.favoritesService.isFavoritedBatch(req.user.id, FavoriteTargetType.POST, postIds),
      ]);
      
      result.items = result.items.map(post => ({
        ...post,
        isLiked: likedMap[post.id] || false,
        isFavorited: favoritedMap[post.id] || false,
      })) as any;
    }
    
    return result;
  }

  @Get(':id')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取帖子详情' })
  async findOne(@Request() req, @Param('id') id: string) {
    const post = await this.postsService.findOne(id);
    
    // 如果用户已登录，附加点赞/收藏状态
    if (req.user) {
      const [isLiked, isFavorited] = await Promise.all([
        this.likesService.isLiked(req.user.id, LikeTargetType.POST, id),
        this.favoritesService.isFavorited(req.user.id, FavoriteTargetType.POST, id),
      ]);
      return { ...post, isLiked, isFavorited };
    }
    
    return post;
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新帖子' })
  update(@Param('id') id: string, @Request() req, @Body() updatePostDto: UpdatePostDto) {
    return this.postsService.update(id, req.user.id, updatePostDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除帖子' })
  remove(@Param('id') id: string, @Request() req) {
    return this.postsService.remove(id, req.user.id);
  }

  // ==================== 点赞 ====================

  @Post(':id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '点赞帖子' })
  async like(@Request() req, @Param('id') id: string) {
    // 确保帖子存在
    await this.postsService.findOne(id);
    return this.likesService.like(req.user.id, LikeTargetType.POST, id, req.user.username);
  }

  @Delete(':id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '取消点赞' })
  async unlike(@Request() req, @Param('id') id: string) {
    return this.likesService.unlike(req.user.id, LikeTargetType.POST, id);
  }

  // ==================== 收藏 ====================

  @Post(':id/favorite')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '收藏帖子' })
  async favorite(@Request() req, @Param('id') id: string) {
    // 确保帖子存在
    await this.postsService.findOne(id);
    return this.favoritesService.favorite(req.user.id, FavoriteTargetType.POST, id);
  }

  @Delete(':id/favorite')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '取消收藏' })
  async unfavorite(@Request() req, @Param('id') id: string) {
    return this.favoritesService.unfavorite(req.user.id, FavoriteTargetType.POST, id);
  }

  // ==================== 评论 ====================

  @Get(':id/comments')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取帖子评论' })
  async getComments(
    @Request() req,
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const result = await this.commentsService.findByTarget('post', id, page, limit);
    
    // 如果用户已登录，附加点赞状态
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
      }));
    }
    
    return result;
  }

  @Post(':id/comments')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '发表评论' })
  async createComment(
    @Request() req,
    @Param('id') id: string,
    @Body() createCommentDto: CreateCommentDto,
  ) {
    // 确保帖子存在
    await this.postsService.findOne(id);
    return this.commentsService.create(req.user.id, {
      ...createCommentDto,
      targetType: CommentTargetType.POST,
      targetId: id,
    }, req.user.username);
  }
}
