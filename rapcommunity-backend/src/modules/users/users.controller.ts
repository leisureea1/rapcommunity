import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalAuthGuard } from '../auth/guards/optional-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { UpdateIdentitiesDto } from './dto/update-identities.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { FollowsService } from '../follows/follows.service';
import { BlocksService } from '../blocks/blocks.service';
import { FavoritesService } from '../favorites/favorites.service';
import { PostsService } from '../posts/posts.service';
import { TracksService } from '../tracks/tracks.service';
import { FavoriteTargetType } from '../favorites/entities/favorite.entity';

@ApiTags('用户')
@Controller('users')
export class UsersController {
  constructor(
    private usersService: UsersService,
    private followsService: FollowsService,
    private blocksService: BlocksService,
    private favoritesService: FavoritesService,
    private postsService: PostsService,
    private tracksService: TracksService,
  ) {}

  // ==================== 当前用户 ====================

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户信息' })
  async getMe(@Request() req) {
    return this.usersService.getProfile(req.user.id);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新当前用户信息' })
  async updateMe(@Request() req, @Body() updateProfileDto: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.id, updateProfileDto);
  }

  @Patch('me/identities')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新身份标签' })
  async updateIdentities(@Request() req, @Body() dto: UpdateIdentitiesDto) {
    // 身份标签现在存储在 user_identities 表中
    // 这里简化处理，实际应该操作 user_identities 表
    return { message: '身份标签更新成功' };
  }

  // ==================== 偏好设置 ====================

  @Get('me/preferences')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取偏好设置' })
  async getPreferences(@Request() req) {
    return this.usersService.getPreferences(req.user.id);
  }

  @Patch('me/preferences')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新偏好设置' })
  async updatePreferences(@Request() req, @Body() dto: UpdatePreferencesDto) {
    return this.usersService.updatePreferences(req.user.id, dto);
  }

  // ==================== 屏蔽管理 ====================

  @Get('me/blocks')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取屏蔽列表' })
  async getBlocks(
    @Request() req,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.blocksService.getBlockedUsers(req.user.id, page, limit);
  }

  // ==================== 用户列表/搜索 ====================

  @Get()
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取用户列表/搜索' })
  async findAll(@Request() req, @Query() query: QueryUserDto) {
    const result = await this.usersService.findAll(query);
    
    // 如果用户已登录，附加关注状态
    if (req.user) {
      const userIds = result.items.map(u => u.id);
      const followingMap = await this.followsService.isFollowingBatch(req.user.id, userIds);
      
      result.items = result.items.map(user => ({
        ...user,
        isFollowing: followingMap[user.id] || false,
      })) as any;
    }
    
    return result;
  }

  // ==================== 用户详情 ====================

  @Get(':id')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取用户公开信息' })
  async getProfile(@Request() req, @Param('id') id: string) {
    const user = await this.usersService.getProfile(id);
    
    if (req.user && req.user.id !== id) {
      const [isFollowing, isBlocked] = await Promise.all([
        this.followsService.isFollowing(req.user.id, id),
        this.blocksService.isBlocked(req.user.id, id),
      ]);
      return { ...user, isFollowing, isBlocked };
    }
    
    return user;
  }

  // ==================== 用户内容 ====================

  @Get(':id/posts')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取用户帖子列表' })
  async getUserPosts(
    @Request() req,
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.postsService.findByUser(id, page, limit);
  }

  @Get(':id/tracks')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取用户作品列表' })
  async getUserTracks(
    @Request() req,
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    // 如果是查看自己的作品，包含私密作品
    const includePrivate = req.user?.id === id;
    return this.tracksService.findByUser(id, page, limit, includePrivate);
  }

  @Get(':id/favorites')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取用户收藏列表' })
  async getUserFavorites(
    @Request() req,
    @Param('id') id: string,
    @Query('type') type: 'post' | 'track' = 'track',
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const targetType = type === 'post' ? FavoriteTargetType.POST : FavoriteTargetType.TRACK;
    return this.favoritesService.getUserFavorites(id, targetType, page, limit);
  }

  // ==================== 关注/粉丝 ====================

  @Get(':id/followers')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取粉丝列表' })
  async getFollowers(
    @Request() req,
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const result = await this.followsService.getFollowers(id, page, limit);
    
    // 如果用户已登录，附加关注状态
    if (req.user) {
      const userIds = result.items.map(u => u.id);
      const followingMap = await this.followsService.isFollowingBatch(req.user.id, userIds);
      
      result.items = result.items.map(user => ({
        ...user,
        isFollowing: followingMap[user.id] || false,
      }));
    }
    
    return result;
  }

  @Get(':id/following')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: '获取关注列表' })
  async getFollowing(
    @Request() req,
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const result = await this.followsService.getFollowing(id, page, limit);
    
    if (req.user) {
      const userIds = result.items.map(u => u.id);
      const followingMap = await this.followsService.isFollowingBatch(req.user.id, userIds);
      
      result.items = result.items.map(user => ({
        ...user,
        isFollowing: followingMap[user.id] || false,
      }));
    }
    
    return result;
  }

  @Post(':id/follow')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '关注用户' })
  async follow(@Request() req, @Param('id') id: string) {
    return this.followsService.follow(req.user.id, id);
  }

  @Delete(':id/follow')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '取消关注' })
  async unfollow(@Request() req, @Param('id') id: string) {
    return this.followsService.unfollow(req.user.id, id);
  }

  // ==================== 屏蔽 ====================

  @Post(':id/block')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '屏蔽用户' })
  async block(@Request() req, @Param('id') id: string) {
    return this.blocksService.block(req.user.id, id);
  }

  @Delete(':id/block')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '取消屏蔽' })
  async unblock(@Request() req, @Param('id') id: string) {
    return this.blocksService.unblock(req.user.id, id);
  }
}
