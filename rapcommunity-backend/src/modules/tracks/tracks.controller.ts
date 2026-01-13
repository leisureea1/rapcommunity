import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TracksService } from './tracks.service';
import { CreateTrackDto } from './dto/create-track.dto';
import { UpdateTrackDto } from './dto/update-track.dto';
import { QueryTrackDto } from './dto/query-track.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalAuthGuard } from '../auth/guards/optional-auth.guard';
import { LikesService } from '../likes/likes.service';
import { FavoritesService } from '../favorites/favorites.service';
import { CommentsService } from '../comments/comments.service';
import { CreateCommentDto } from '../comments/dto/create-comment.dto';
import { LikeTargetType } from '../likes/entities/like.entity';
import { FavoriteTargetType } from '../favorites/entities/favorite.entity';
import { CommentTargetType } from '../comments/entities/comment.entity';

@ApiTags('作品')
@Controller('tracks')
export class TracksController {
  constructor(
    private tracksService: TracksService,
    private likesService: LikesService,
    private favoritesService: FavoritesService,
    private commentsService: CommentsService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '上传作品' })
  create(@Request() req, @Body() createTrackDto: CreateTrackDto) {
    return this.tracksService.create(req.user.id, createTrackDto);
  }

  @Get()
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取作品列表' })
  async findAll(@Request() req, @Query() query: QueryTrackDto) {
    const result = await this.tracksService.findAll(query);
    
    // 如果用户已登录，附加点赞/收藏状态
    if (req.user) {
      const trackIds = result.items.map(t => t.id);
      const [likedMap, favoritedMap] = await Promise.all([
        this.likesService.isLikedBatch(req.user.id, LikeTargetType.TRACK, trackIds),
        this.favoritesService.isFavoritedBatch(req.user.id, FavoriteTargetType.TRACK, trackIds),
      ]);
      
      result.items = result.items.map(track => ({
        ...track,
        isLiked: likedMap[track.id] || false,
        isFavorited: favoritedMap[track.id] || false,
      })) as any;
    }
    
    return result;
  }

  @Get('recommended')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取推荐作品' })
  async findRecommended(@Request() req, @Query('limit') limit?: number) {
    const result = await this.tracksService.findRecommended(limit);
    
    if (req.user && result.length) {
      const trackIds = result.map(t => t.id);
      const likedMap = await this.likesService.isLikedBatch(req.user.id, LikeTargetType.TRACK, trackIds);
      
      return result.map(track => ({
        ...track,
        isLiked: likedMap[track.id] || false,
      }));
    }
    
    return result;
  }

  @Get('user/:userId')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取用户作品' })
  async findByUser(
    @Request() req,
    @Param('userId') userId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const result = await this.tracksService.findByUser(userId, page, limit);
    
    if (req.user) {
      const trackIds = result.items.map(t => t.id);
      const [likedMap, favoritedMap] = await Promise.all([
        this.likesService.isLikedBatch(req.user.id, LikeTargetType.TRACK, trackIds),
        this.favoritesService.isFavoritedBatch(req.user.id, FavoriteTargetType.TRACK, trackIds),
      ]);
      
      result.items = result.items.map(track => ({
        ...track,
        isLiked: likedMap[track.id] || false,
        isFavorited: favoritedMap[track.id] || false,
      })) as any;
    }
    
    return result;
  }

  @Get(':id')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取作品详情' })
  async findOne(@Request() req, @Param('id') id: string) {
    const track = await this.tracksService.findOne(id);
    
    if (req.user) {
      const [isLiked, isFavorited] = await Promise.all([
        this.likesService.isLiked(req.user.id, LikeTargetType.TRACK, id),
        this.favoritesService.isFavorited(req.user.id, FavoriteTargetType.TRACK, id),
      ]);
      return { ...track, isLiked, isFavorited };
    }
    
    return track;
  }

  @Post(':id/play')
  @ApiOperation({ summary: '记录播放' })
  async play(@Param('id') id: string) {
    await this.tracksService.incrementPlayCount(id);
    return { message: '播放已记录' };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新作品' })
  update(@Param('id') id: string, @Request() req, @Body() updateTrackDto: UpdateTrackDto) {
    return this.tracksService.update(id, req.user.id, updateTrackDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '删除作品' })
  remove(@Param('id') id: string, @Request() req) {
    return this.tracksService.remove(id, req.user.id);
  }

  // ==================== 点赞 ====================

  @Post(':id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '点赞作品' })
  async like(@Request() req, @Param('id') id: string) {
    await this.tracksService.findOne(id);
    return this.likesService.like(req.user.id, LikeTargetType.TRACK, id, req.user.username);
  }

  @Delete(':id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '取消点赞' })
  async unlike(@Request() req, @Param('id') id: string) {
    return this.likesService.unlike(req.user.id, LikeTargetType.TRACK, id);
  }

  // ==================== 收藏 ====================

  @Post(':id/favorite')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '收藏作品' })
  async favorite(@Request() req, @Param('id') id: string) {
    await this.tracksService.findOne(id);
    return this.favoritesService.favorite(req.user.id, FavoriteTargetType.TRACK, id);
  }

  @Delete(':id/favorite')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '取消收藏' })
  async unfavorite(@Request() req, @Param('id') id: string) {
    return this.favoritesService.unfavorite(req.user.id, FavoriteTargetType.TRACK, id);
  }

  // ==================== 评论 ====================

  @Get(':id/comments')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取作品评论' })
  async getComments(
    @Request() req,
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const result = await this.commentsService.findByTarget('track', id, page, limit);
    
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
    await this.tracksService.findOne(id);
    return this.commentsService.create(req.user.id, {
      ...createCommentDto,
      targetType: CommentTargetType.TRACK,
      targetId: id,
    });
  }
}
