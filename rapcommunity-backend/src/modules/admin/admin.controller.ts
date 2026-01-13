import {
  Controller,
  Get,
  Patch,
  Delete,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { Roles } from './decorators/roles.decorator';
import { AdminService } from './admin.service';
import { UserRole } from '../users/entities/user.entity';
import { PostStatus } from '../posts/entities/post.entity';
import { ReportStatus } from '../reports/entities/report.entity';

@ApiTags('管理后台')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ========== 仪表盘 ==========
  @Get('dashboard/stats')
  @ApiOperation({ summary: '获取统计概览' })
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  // ========== 用户管理 ==========
  @Get('users')
  @ApiOperation({ summary: '获取用户列表' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'role', enum: UserRole, required: false })
  @ApiQuery({ name: 'status', enum: ['active', 'banned'], required: false })
  async getUsers(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('search') search?: string,
    @Query('role') role?: UserRole,
    @Query('status') status?: string,
  ) {
    return this.adminService.getUsers({ page: +page, limit: +limit, search, role, status });
  }

  @Patch('users/:id/role')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '修改用户角色' })
  async updateUserRole(
    @Request() req,
    @Param('id', ParseUUIDPipe) userId: string,
    @Body('role') role: UserRole,
  ) {
    return this.adminService.updateUserRole(userId, role, req.user.id);
  }

  @Post('users/:id/ban')
  @ApiOperation({ summary: '封禁用户' })
  async banUser(
    @Request() req,
    @Param('id', ParseUUIDPipe) userId: string,
    @Body('reason') reason: string,
  ) {
    return this.adminService.banUser(userId, reason, req.user.id);
  }

  @Post('users/:id/unban')
  @ApiOperation({ summary: '解封用户' })
  async unbanUser(
    @Request() req,
    @Param('id', ParseUUIDPipe) userId: string,
  ) {
    return this.adminService.unbanUser(userId, req.user.id);
  }

  @Patch('users/:id/verify')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '设置/取消官方认证' })
  async setUserVerified(
    @Param('id', ParseUUIDPipe) userId: string,
    @Body('verified') verified: boolean,
  ) {
    return this.adminService.setUserVerified(userId, verified);
  }

  // ========== 帖子管理 ==========
  @Get('posts')
  @ApiOperation({ summary: '获取帖子列表' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'status', enum: PostStatus, required: false })
  @ApiQuery({ name: 'search', required: false })
  async getPosts(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('status') status?: PostStatus,
    @Query('search') search?: string,
  ) {
    return this.adminService.getPosts({ page: +page, limit: +limit, status, search });
  }

  @Patch('posts/:id/status')
  @ApiOperation({ summary: '修改帖子状态' })
  async updatePostStatus(
    @Request() req,
    @Param('id', ParseUUIDPipe) postId: string,
    @Body('status') status: PostStatus,
    @Body('reason') reason?: string,
  ) {
    return this.adminService.updatePostStatus(postId, status, req.user.id, reason);
  }

  @Patch('posts/:id/pin')
  @ApiOperation({ summary: '置顶/取消置顶' })
  async setPostPinned(
    @Param('id', ParseUUIDPipe) postId: string,
    @Body('pinned') pinned: boolean,
  ) {
    return this.adminService.setPostPinned(postId, pinned);
  }

  @Patch('posts/:id/feature')
  @ApiOperation({ summary: '设为精华/取消精华' })
  async setPostFeatured(
    @Param('id', ParseUUIDPipe) postId: string,
    @Body('featured') featured: boolean,
  ) {
    return this.adminService.setPostFeatured(postId, featured);
  }

  @Delete('posts/:id')
  @ApiOperation({ summary: '删除帖子' })
  async deletePost(
    @Request() req,
    @Param('id', ParseUUIDPipe) postId: string,
    @Body('reason') reason: string,
  ) {
    return this.adminService.deletePost(postId, req.user.id, reason);
  }

  // ========== 作品管理 ==========
  @Get('tracks')
  @ApiOperation({ summary: '获取作品列表' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'search', required: false })
  async getTracks(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.adminService.getTracks({ page: +page, limit: +limit, status, search });
  }

  @Patch('tracks/:id/recommend')
  @ApiOperation({ summary: '推荐/取消推荐' })
  async setTrackRecommended(
    @Param('id', ParseUUIDPipe) trackId: string,
    @Body('recommended') recommended: boolean,
  ) {
    return this.adminService.setTrackRecommended(trackId, recommended);
  }

  @Delete('tracks/:id')
  @ApiOperation({ summary: '删除作品' })
  async deleteTrack(
    @Request() req,
    @Param('id', ParseUUIDPipe) trackId: string,
    @Body('reason') reason: string,
  ) {
    return this.adminService.deleteTrack(trackId, req.user.id, reason);
  }

  // ========== 评论管理 ==========
  @Get('comments')
  @ApiOperation({ summary: '获取评论列表' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'status', required: false })
  async getComments(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('status') status?: string,
  ) {
    return this.adminService.getComments({ page: +page, limit: +limit, status });
  }

  @Delete('comments/:id')
  @ApiOperation({ summary: '删除评论' })
  async deleteComment(
    @Request() req,
    @Param('id', ParseUUIDPipe) commentId: string,
  ) {
    return this.adminService.deleteComment(commentId, req.user.id);
  }

  // ========== 举报管理 ==========
  @Get('reports')
  @ApiOperation({ summary: '获取举报列表' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'status', enum: ReportStatus, required: false })
  async getReports(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('status') status?: ReportStatus,
  ) {
    return this.adminService.getReports({ page: +page, limit: +limit, status });
  }

  @Patch('reports/:id')
  @ApiOperation({ summary: '处理举报' })
  async handleReport(
    @Request() req,
    @Param('id', ParseUUIDPipe) reportId: string,
    @Body('action') action: string,
    @Body('note') note?: string,
  ) {
    return this.adminService.handleReport(reportId, req.user.id, action, note);
  }

  @Patch('reports/:id/ignore')
  @ApiOperation({ summary: '忽略举报' })
  async ignoreReport(
    @Request() req,
    @Param('id', ParseUUIDPipe) reportId: string,
    @Body('note') note?: string,
  ) {
    return this.adminService.ignoreReport(reportId, req.user.id, note);
  }
}
