import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { User } from './entities/user.entity';
import { UserPreference } from './entities/user-preference.entity';
import { QueryUserDto } from './dto/query-user.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(UserPreference)
    private preferencesRepository: Repository<UserPreference>,
  ) {}

  async create(data: Partial<User>): Promise<User> {
    const user = this.usersRepository.create(data);
    const saved = await this.usersRepository.save(user);
    
    // 创建默认偏好设置
    await this.preferencesRepository.save({ userId: saved.id });
    
    return saved;
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id, deletedAt: IsNull() } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email, deletedAt: IsNull() } });
  }

  async findByPhone(phone: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { phone, deletedAt: IsNull() } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { username, deletedAt: IsNull() } });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.usersRepository.update(id, { lastLoginAt: new Date() });
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.usersRepository.update(id, { passwordHash });
  }

  // 获取用户列表 (搜索/发现)
  async findAll(query: QueryUserDto) {
    const { page = 1, limit = 20, keyword, sort = 'followers' } = query;

    const qb = this.usersRepository.createQueryBuilder('user')
      .where('user.deletedAt IS NULL')
      .andWhere('user.status = :status', { status: 'active' });

    // 关键词搜索
    if (keyword) {
      qb.andWhere('(user.username ILIKE :keyword OR user.displayName ILIKE :keyword)', {
        keyword: `%${keyword}%`,
      });
    }

    // 排序
    switch (sort) {
      case 'tracks':
        qb.orderBy('user.totalPlays', 'DESC');
        break;
      case 'latest':
        qb.orderBy('user.createdAt', 'DESC');
        break;
      default:
        qb.orderBy('user.followersCount', 'DESC');
    }

    const [items, total] = await qb
      .select([
        'user.id',
        'user.username',
        'user.displayName',
        'user.avatar',
        'user.bio',
        'user.isVerified',
        'user.followersCount',
        'user.totalPlays',
      ])
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async getProfile(id: string): Promise<any> {
    const user = await this.usersRepository.findOne({
      where: { id, deletedAt: IsNull() },
      select: [
        'id', 'username', 'displayName', 'avatar', 'bio', 'location',
        'role', 'isVerified', 'followersCount',
        'followingCount', 'totalPlays', 'createdAt'
      ],
    });
    if (!user) throw new NotFoundException('用户不存在');
    return user;
  }

  async getFullProfile(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id, deletedAt: IsNull() },
    });
    if (!user) throw new NotFoundException('用户不存在');
    return user;
  }

  async updateProfile(id: string, data: Partial<User>): Promise<any> {
    // 过滤掉不允许更新的字段
    const { passwordHash, role, isVerified, status, followersCount, followingCount, totalPlays, ...allowedData } = data as any;
    
    await this.usersRepository.update(id, allowedData);
    return this.getProfile(id);
  }

  // 偏好设置
  async getPreferences(userId: string): Promise<UserPreference> {
    let preferences = await this.preferencesRepository.findOne({
      where: { userId },
    });

    if (!preferences) {
      preferences = await this.preferencesRepository.save({ userId });
    }

    return preferences;
  }

  async updatePreferences(userId: string, dto: UpdatePreferencesDto): Promise<UserPreference> {
    let preferences = await this.preferencesRepository.findOne({
      where: { userId },
    });

    if (!preferences) {
      preferences = this.preferencesRepository.create({ userId, ...dto });
    } else {
      Object.assign(preferences, dto);
    }

    return this.preferencesRepository.save(preferences);
  }

  // 获取热门用户 (音乐人)
  async findTrendingArtists(limit = 10): Promise<any[]> {
    return this.usersRepository
      .createQueryBuilder('user')
      .where('user.deletedAt IS NULL')
      .andWhere('user.status = :status', { status: 'active' })
      .orderBy('user.followersCount', 'DESC')
      .select([
        'user.id',
        'user.username',
        'user.displayName',
        'user.avatar',
        'user.bio',
        'user.isVerified',
        'user.followersCount',
        'user.totalPlays',
      ])
      .take(limit)
      .getMany();
  }
}
