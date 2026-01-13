import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Track } from '../tracks/entities/track.entity';
import { Post } from '../posts/entities/post.entity';

@Injectable()
export class DiscoveryService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Track)
    private tracksRepository: Repository<Track>,
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
  ) {}

  // 热门音乐人 (按粉丝数+播放量)
  async getTrendingArtists(limit = 10) {
    const users = await this.usersRepository
      .createQueryBuilder('user')
      .where('user.status = :status', { status: 'active' })
      .andWhere('user.deletedAt IS NULL')
      .andWhere('(user.totalPlays > 0 OR user.followersCount > 0)')
      .orderBy('user.followersCount', 'DESC')
      .addOrderBy('user.totalPlays', 'DESC')
      .take(limit)
      .getMany();

    return users.map(u => this.formatUser(u));
  }

  // 热门作品 (按播放量+点赞)
  async getTrendingTracks(limit = 10) {
    const tracks = await this.tracksRepository
      .createQueryBuilder('track')
      .leftJoinAndSelect('track.user', 'user')
      .where('track.status = :status', { status: 'published' })
      .andWhere('track.visibility = :visibility', { visibility: 'public' })
      .andWhere('track.deletedAt IS NULL')
      .orderBy('track.playCount', 'DESC')
      .addOrderBy('track.likeCount', 'DESC')
      .take(limit)
      .getMany();

    return tracks.map(t => this.formatTrack(t));
  }

  // 最新内容
  async getLatest(type: 'all' | 'tracks' | 'posts' = 'all', limit = 20) {
    const result: any = {};

    if (type === 'all' || type === 'tracks') {
      const tracks = await this.tracksRepository
        .createQueryBuilder('track')
        .leftJoinAndSelect('track.user', 'user')
        .where('track.status = :status', { status: 'published' })
        .andWhere('track.visibility = :visibility', { visibility: 'public' })
        .andWhere('track.deletedAt IS NULL')
        .orderBy('track.createdAt', 'DESC')
        .take(type === 'all' ? 10 : limit)
        .getMany();
      result.tracks = tracks.map(t => this.formatTrack(t));
    }

    if (type === 'all' || type === 'posts') {
      const posts = await this.postsRepository
        .createQueryBuilder('post')
        .leftJoinAndSelect('post.user', 'user')
        .leftJoinAndSelect('post.category', 'category')
        .where('post.status = :status', { status: 'published' })
        .andWhere('post.deletedAt IS NULL')
        .orderBy('post.createdAt', 'DESC')
        .take(type === 'all' ? 10 : limit)
        .getMany();
      result.posts = posts.map(p => this.formatPost(p));
    }

    return result;
  }

  // 推荐内容 (推荐作品 + 精华帖子)
  async getRecommended(limit = 10) {
    const [tracks, posts] = await Promise.all([
      this.tracksRepository
        .createQueryBuilder('track')
        .leftJoinAndSelect('track.user', 'user')
        .where('track.status = :status', { status: 'published' })
        .andWhere('track.visibility = :visibility', { visibility: 'public' })
        .andWhere('track.isRecommended = true')
        .andWhere('track.deletedAt IS NULL')
        .orderBy('track.createdAt', 'DESC')
        .take(limit)
        .getMany(),
      this.postsRepository
        .createQueryBuilder('post')
        .leftJoinAndSelect('post.user', 'user')
        .leftJoinAndSelect('post.category', 'category')
        .where('post.status = :status', { status: 'published' })
        .andWhere('post.isFeatured = true')
        .andWhere('post.deletedAt IS NULL')
        .orderBy('post.createdAt', 'DESC')
        .take(limit)
        .getMany(),
    ]);

    return {
      tracks: tracks.map(t => this.formatTrack(t)),
      posts: posts.map(p => this.formatPost(p)),
    };
  }

  // 全局搜索
  async search(keyword: string, type: 'all' | 'users' | 'tracks' | 'posts' = 'all', page = 1, limit = 20) {
    const result: any = { keyword };
    const searchTerm = `%${keyword}%`;

    if (type === 'all' || type === 'users') {
      const [users, usersTotal] = await this.usersRepository
        .createQueryBuilder('user')
        .where('user.status = :status', { status: 'active' })
        .andWhere('user.deletedAt IS NULL')
        .andWhere('(user.username ILIKE :term OR user.displayName ILIKE :term OR user.bio ILIKE :term)', { term: searchTerm })
        .orderBy('user.followersCount', 'DESC')
        .skip(type === 'all' ? 0 : (page - 1) * limit)
        .take(type === 'all' ? 5 : limit)
        .getManyAndCount();
      
      result.users = { items: users.map(u => this.formatUser(u)), total: usersTotal };
    }

    if (type === 'all' || type === 'tracks') {
      const [tracks, tracksTotal] = await this.tracksRepository
        .createQueryBuilder('track')
        .leftJoinAndSelect('track.user', 'user')
        .where('track.status = :status', { status: 'published' })
        .andWhere('track.visibility = :visibility', { visibility: 'public' })
        .andWhere('track.deletedAt IS NULL')
        .andWhere('(track.title ILIKE :term OR track.description ILIKE :term)', { term: searchTerm })
        .orderBy('track.playCount', 'DESC')
        .skip(type === 'all' ? 0 : (page - 1) * limit)
        .take(type === 'all' ? 5 : limit)
        .getManyAndCount();
      
      result.tracks = { items: tracks.map(t => this.formatTrack(t)), total: tracksTotal };
    }

    if (type === 'all' || type === 'posts') {
      const [posts, postsTotal] = await this.postsRepository
        .createQueryBuilder('post')
        .leftJoinAndSelect('post.user', 'user')
        .leftJoinAndSelect('post.category', 'category')
        .where('post.status = :status', { status: 'published' })
        .andWhere('post.deletedAt IS NULL')
        .andWhere('(post.title ILIKE :term OR post.content ILIKE :term)', { term: searchTerm })
        .orderBy('post.createdAt', 'DESC')
        .skip(type === 'all' ? 0 : (page - 1) * limit)
        .take(type === 'all' ? 5 : limit)
        .getManyAndCount();
      
      result.posts = { items: posts.map(p => this.formatPost(p)), total: postsTotal };
    }

    return result;
  }

  // 搜索建议 (热门搜索词 + 匹配建议)
  async getSearchSuggestions(keyword: string, limit = 10) {
    const suggestions: string[] = [];
    const searchTerm = `${keyword}%`;

    // 匹配用户名
    const users = await this.usersRepository
      .createQueryBuilder('user')
      .select('user.username')
      .where('user.status = :status', { status: 'active' })
      .andWhere('user.deletedAt IS NULL')
      .andWhere('user.username ILIKE :term', { term: searchTerm })
      .take(3)
      .getMany();
    suggestions.push(...users.map(u => u.username));

    // 匹配作品标题
    const tracks = await this.tracksRepository
      .createQueryBuilder('track')
      .select('track.title')
      .where('track.status = :status', { status: 'published' })
      .andWhere('track.deletedAt IS NULL')
      .andWhere('track.title ILIKE :term', { term: searchTerm })
      .take(3)
      .getMany();
    suggestions.push(...tracks.map(t => t.title));

    // 匹配帖子标题
    const posts = await this.postsRepository
      .createQueryBuilder('post')
      .select('post.title')
      .where('post.status = :status', { status: 'published' })
      .andWhere('post.deletedAt IS NULL')
      .andWhere('post.title ILIKE :term', { term: searchTerm })
      .take(3)
      .getMany();
    suggestions.push(...posts.map(p => p.title));

    // 去重并限制数量
    return [...new Set(suggestions)].slice(0, limit);
  }

  // 热门搜索词
  getHotKeywords() {
    return [
      'freestyle', 'trap', 'beat', 'cypher', 
      'old school', 'drill', '说唱', '制作人',
    ];
  }

  private formatUser(user: User) {
    return {
      id: user.id,
      username: user.username,
      nickname: user.displayName,
      avatar: user.avatar,
      bio: user.bio,
      isVerified: user.isVerified,
      followerCount: user.followersCount,
      totalPlays: user.totalPlays,
    };
  }

  private formatTrack(track: Track) {
    return {
      id: track.id,
      title: track.title,
      coverUrl: track.coverUrl,
      duration: track.duration,
      playCount: track.playCount,
      likeCount: track.likeCount,
      createdAt: track.createdAt,
      author: track.user ? {
        id: track.user.id,
        username: track.user.username,
        nickname: track.user.displayName,
        avatar: track.user.avatar,
      } : null,
      tags: track.tags || [],
    };
  }

  private formatPost(post: Post) {
    return {
      id: post.id,
      title: post.title,
      viewCount: post.viewCount,
      likeCount: post.likeCount,
      commentCount: post.commentCount,
      createdAt: post.createdAt,
      author: post.user ? {
        id: post.user.id,
        username: post.user.username,
        nickname: post.user.displayName,
        avatar: post.user.avatar,
      } : null,
      category: post.category ? {
        id: post.category.id,
        name: post.category.name,
        slug: post.category.slug,
      } : null,
    };
  }
}
