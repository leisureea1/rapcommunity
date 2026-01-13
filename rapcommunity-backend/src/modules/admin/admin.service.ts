import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { User, UserRole } from '../users/entities/user.entity';
import { Post, PostStatus } from '../posts/entities/post.entity';
import { Track } from '../tracks/entities/track.entity';
import { Comment } from '../comments/entities/comment.entity';
import { Report, ReportStatus } from '../reports/entities/report.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
    @InjectRepository(Track)
    private tracksRepository: Repository<Track>,
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
    @InjectRepository(Report)
    private reportsRepository: Repository<Report>,
  ) {}

  // ========== 仪表盘 ==========
  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalUsers,
      todayUsers,
      totalPosts,
      todayPosts,
      totalTracks,
      todayTracks,
      pendingReports,
    ] = await Promise.all([
      this.usersRepository.count({ where: { deletedAt: undefined } }),
      this.usersRepository.count({ where: { createdAt: Between(today, tomorrow) } }),
      this.postsRepository.count({ where: { deletedAt: undefined } }),
      this.postsRepository.count({ where: { createdAt: Between(today, tomorrow) } }),
      this.tracksRepository.count({ where: { deletedAt: undefined } }),
      this.tracksRepository.count({ where: { createdAt: Between(today, tomorrow) } }),
      this.reportsRepository.count({ where: { status: ReportStatus.PENDING } }),
    ]);

    return {
      users: { total: totalUsers, today: todayUsers },
      posts: { total: totalPosts, today: todayPosts },
      tracks: { total: totalTracks, today: todayTracks },
      pendingReports,
    };
  }

  // ========== 用户管理 ==========
  async getUsers(query: { page?: number; limit?: number; search?: string; role?: UserRole; status?: string }) {
    const { page = 1, limit = 20, search, role, status } = query;
    
    const qb = this.usersRepository.createQueryBuilder('user');

    if (search) {
      qb.andWhere('(user.username ILIKE :search OR user.email ILIKE :search)', { search: `%${search}%` });
    }
    if (role) {
      qb.andWhere('user.role = :role', { role });
    }
    if (status === 'banned') {
      qb.andWhere("user.status = 'banned'");
    } else if (status === 'active') {
      qb.andWhere("user.status = 'active' AND user.deletedAt IS NULL");
    }

    const [items, total] = await qb
      .orderBy('user.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async updateUserRole(userId: string, role: UserRole, adminId: string) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('用户不存在');
    
    user.role = role;
    return this.usersRepository.save(user);
  }

  async banUser(userId: string, reason: string, adminId: string) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('用户不存在');
    if (user.role === UserRole.ADMIN) throw new BadRequestException('不能封禁管理员');
    
    user.status = 'banned';
    return this.usersRepository.save(user);
  }

  async unbanUser(userId: string, adminId: string) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('用户不存在');
    
    user.status = 'active';
    return this.usersRepository.save(user);
  }

  async setUserVerified(userId: string, verified: boolean) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('用户不存在');
    
    user.isVerified = verified;
    return this.usersRepository.save(user);
  }

  // ========== 帖子管理 ==========
  async getPosts(query: { page?: number; limit?: number; status?: PostStatus; search?: string }) {
    const { page = 1, limit = 20, status, search } = query;
    
    const qb = this.postsRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.user', 'user')
      .leftJoinAndSelect('post.category', 'category');

    if (status) {
      qb.andWhere('post.status = :status', { status });
    }
    if (search) {
      qb.andWhere('post.title ILIKE :search', { search: `%${search}%` });
    }

    const [items, total] = await qb
      .orderBy('post.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async updatePostStatus(postId: string, status: PostStatus, adminId: string, reason?: string) {
    const post = await this.postsRepository.findOne({ where: { id: postId } });
    if (!post) throw new NotFoundException('帖子不存在');
    
    post.status = status;
    if (status === PostStatus.HIDDEN && reason) {
      post.deleteReason = reason;
      post.deletedBy = adminId;
    }
    return this.postsRepository.save(post);
  }

  async setPostPinned(postId: string, pinned: boolean) {
    const post = await this.postsRepository.findOne({ where: { id: postId } });
    if (!post) throw new NotFoundException('帖子不存在');
    
    post.isPinned = pinned;
    return this.postsRepository.save(post);
  }

  async setPostFeatured(postId: string, featured: boolean) {
    const post = await this.postsRepository.findOne({ where: { id: postId } });
    if (!post) throw new NotFoundException('帖子不存在');
    
    post.isFeatured = featured;
    return this.postsRepository.save(post);
  }

  async deletePost(postId: string, adminId: string, reason: string) {
    const post = await this.postsRepository.findOne({ where: { id: postId } });
    if (!post) throw new NotFoundException('帖子不存在');
    
    post.deletedAt = new Date();
    post.deletedBy = adminId;
    post.deleteReason = reason;
    return this.postsRepository.save(post);
  }

  // ========== 作品管理 ==========
  async getTracks(query: { page?: number; limit?: number; status?: string; search?: string }) {
    const { page = 1, limit = 20, status, search } = query;
    
    const qb = this.tracksRepository
      .createQueryBuilder('track')
      .leftJoinAndSelect('track.user', 'user');

    if (status) {
      qb.andWhere('track.status = :status', { status });
    }
    if (search) {
      qb.andWhere('track.title ILIKE :search', { search: `%${search}%` });
    }

    const [items, total] = await qb
      .orderBy('track.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async setTrackRecommended(trackId: string, recommended: boolean) {
    const track = await this.tracksRepository.findOne({ where: { id: trackId } });
    if (!track) throw new NotFoundException('作品不存在');
    
    track.isRecommended = recommended;
    return this.tracksRepository.save(track);
  }

  async deleteTrack(trackId: string, adminId: string, reason: string) {
    const track = await this.tracksRepository.findOne({ where: { id: trackId } });
    if (!track) throw new NotFoundException('作品不存在');
    
    track.deletedAt = new Date();
    track.deletedBy = adminId;
    track.deleteReason = reason;
    return this.tracksRepository.save(track);
  }

  // ========== 评论管理 ==========
  async getComments(query: { page?: number; limit?: number; status?: string }) {
    const { page = 1, limit = 20, status } = query;
    
    const qb = this.commentsRepository
      .createQueryBuilder('comment')
      .leftJoinAndSelect('comment.user', 'user');

    if (status) {
      qb.andWhere('comment.status = :status', { status });
    }

    const [items, total] = await qb
      .orderBy('comment.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async deleteComment(commentId: string, adminId: string) {
    const comment = await this.commentsRepository.findOne({ where: { id: commentId } });
    if (!comment) throw new NotFoundException('评论不存在');
    
    comment.deletedAt = new Date();
    return this.commentsRepository.save(comment);
  }

  // ========== 举报管理 ==========
  async getReports(query: { page?: number; limit?: number; status?: ReportStatus }) {
    const { page = 1, limit = 20, status } = query;
    
    const qb = this.reportsRepository
      .createQueryBuilder('report')
      .leftJoinAndSelect('report.reporter', 'reporter');

    if (status) {
      qb.andWhere('report.status = :status', { status });
    }

    const [items, total] = await qb
      .orderBy('report.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async handleReport(reportId: string, adminId: string, action: string, note?: string) {
    const report = await this.reportsRepository.findOne({ where: { id: reportId } });
    if (!report) throw new NotFoundException('举报不存在');
    
    report.status = ReportStatus.HANDLED;
    report.handlerId = adminId;
    report.handleAction = action;
    report.handleNote = note || '';
    report.handledAt = new Date();
    return this.reportsRepository.save(report);
  }

  async ignoreReport(reportId: string, adminId: string, note?: string) {
    const report = await this.reportsRepository.findOne({ where: { id: reportId } });
    if (!report) throw new NotFoundException('举报不存在');
    
    report.status = ReportStatus.IGNORED;
    report.handlerId = adminId;
    report.handleNote = note || '';
    report.handledAt = new Date();
    return this.reportsRepository.save(report);
  }
}
