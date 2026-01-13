import { Injectable, UnauthorizedException, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, MoreThan } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { RefreshToken } from './entities/refresh-token.entity';
import { PasswordResetToken } from './entities/password-reset-token.entity';
import { User } from '../users/entities/user.entity';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private notificationService: NotificationService,
    @InjectRepository(RefreshToken)
    private refreshTokenRepository: Repository<RefreshToken>,
    @InjectRepository(PasswordResetToken)
    private passwordResetTokenRepository: Repository<PasswordResetToken>,
  ) {}

  async validateUser(account: string, password: string): Promise<User | null> {
    let user: User | null = null;
    
    // 判断账号类型：邮箱、手机号或用户名
    if (account.includes('@')) {
      // 邮箱
      user = await this.usersService.findByEmail(account);
    } else if (/^1[3-9]\d{9}$/.test(account)) {
      // 手机号（中国大陆）
      user = await this.usersService.findByPhone(account);
    } else {
      // 用户名
      user = await this.usersService.findByUsername(account);
    }
    
    if (user && await bcrypt.compare(password, user.passwordHash)) {
      if (user.isBanned) {
        throw new UnauthorizedException('账号已被封禁');
      }
      return user;
    }
    return null;
  }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('邮箱已被注册');
    }

    const existingUsername = await this.usersService.findByUsername(registerDto.username);
    if (existingUsername) {
      throw new ConflictException('用户名已被使用');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = await this.usersService.create({
      ...registerDto,
      passwordHash: hashedPassword,
    });

    return this.generateTokens(user);
  }

  async login(user: User, deviceInfo?: string, ipAddress?: string) {
    await this.usersService.updateLastLogin(user.id);
    return this.generateTokens(user, deviceInfo, ipAddress);
  }

  async refreshTokens(refreshToken: string) {
    const tokenRecord = await this.refreshTokenRepository.findOne({
      where: { tokenHash: this.hashToken(refreshToken) },
      relations: ['user'],
    });

    if (!tokenRecord || tokenRecord.revokedAt || tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('无效的刷新令牌');
    }

    // Revoke old token (rotation)
    tokenRecord.revokedAt = new Date();
    await this.refreshTokenRepository.save(tokenRecord);

    return this.generateTokens(tokenRecord.user, tokenRecord.deviceInfo, tokenRecord.ipAddress);
  }

  async logout(userId: string, refreshToken: string) {
    await this.refreshTokenRepository.update(
      { userId, tokenHash: this.hashToken(refreshToken) },
      { revokedAt: new Date() },
    );
  }

  async revokeAllTokens(userId: string) {
    await this.refreshTokenRepository
      .createQueryBuilder()
      .update()
      .set({ revokedAt: new Date() })
      .where('userId = :userId AND revokedAt IS NULL', { userId })
      .execute();
  }

  // 获取当前用户信息
  async getMe(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      nickname: user.displayName,
      avatar: user.avatar,
      bio: user.bio,
      location: user.location,
      role: user.role,
      isVerified: user.isVerified,
      followerCount: user.followersCount,
      followingCount: user.followingCount,
      createdAt: user.createdAt,
    };
  }

  // 修改密码
  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    const isValid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!isValid) {
      throw new BadRequestException('当前密码错误');
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
    await this.usersService.updatePassword(userId, hashedPassword);

    // 撤销所有 refresh token，强制重新登录
    await this.revokeAllTokens(userId);

    return { message: '密码修改成功，请重新登录' };
  }

  // 忘记密码 - 生成重置令牌
  async forgotPassword(email?: string, phone?: string, ipAddress?: string) {
    let user: User | null = null;
    
    if (email) {
      user = await this.usersService.findByEmail(email);
    } else if (phone) {
      user = await this.usersService.findByPhone(phone);
    }

    if (!user) {
      // 为了安全，不透露用户是否存在
      return { message: '如果该账号存在，重置链接已发送' };
    }

    // 生成随机 token
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(token);

    // 15分钟过期
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15);

    await this.passwordResetTokenRepository.save({
      userId: user.id,
      tokenHash,
      expiresAt,
      ipAddress,
    });

    // TODO: 发送邮件或短信
    if (email) {
      await this.notificationService.sendPasswordReset(email, token);
    } else if (phone) {
      // 手机号使用6位验证码
      const code = token.slice(0, 6);
      await this.notificationService.sendPasswordReset(phone, code);
    }

    // 开发环境返回 token 方便测试
    if (this.configService.get('NODE_ENV') === 'development') {
      return { message: '重置链接已发送', token };
    }

    return { message: '如果该账号存在，重置链接已发送' };
  }

  // 重置密码
  async resetPassword(token: string, newPassword: string) {
    const tokenHash = this.hashToken(token);
    const tokenRecord = await this.passwordResetTokenRepository.findOne({
      where: {
        tokenHash,
        usedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
    });

    if (!tokenRecord) {
      throw new BadRequestException('无效或已过期的重置令牌');
    }

    // 更新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.usersService.updatePassword(tokenRecord.userId, hashedPassword);

    // 标记 token 已使用
    tokenRecord.usedAt = new Date();
    await this.passwordResetTokenRepository.save(tokenRecord);

    // 撤销所有 refresh token
    await this.revokeAllTokens(tokenRecord.userId);

    return { message: '密码重置成功，请重新登录' };
  }

  // 获取登录设备列表
  async getSessions(userId: string) {
    const sessions = await this.refreshTokenRepository.find({
      where: {
        userId,
        revokedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
      select: ['id', 'deviceInfo', 'ipAddress', 'createdAt'],
      order: { createdAt: 'DESC' },
    });

    return sessions;
  }

  // 踢出指定设备
  async revokeSession(userId: string, sessionId: string) {
    const result = await this.refreshTokenRepository.update(
      { id: sessionId, userId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );

    if (result.affected === 0) {
      throw new NotFoundException('会话不存在');
    }

    return { message: '设备已下线' };
  }

  // 踢出所有其他设备
  async revokeOtherSessions(userId: string, currentRefreshToken: string) {
    const currentTokenHash = this.hashToken(currentRefreshToken);
    
    await this.refreshTokenRepository
      .createQueryBuilder()
      .update()
      .set({ revokedAt: new Date() })
      .where('userId = :userId AND revokedAt IS NULL AND tokenHash != :currentTokenHash', {
        userId,
        currentTokenHash,
      })
      .execute();

    return { message: '其他设备已全部下线' };
  }

  private async generateTokens(user: User, deviceInfo?: string, ipAddress?: string) {
    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN', '30d'),
    });

    // Store refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await this.refreshTokenRepository.save({
      userId: user.id,
      tokenHash: this.hashToken(refreshToken),
      deviceInfo,
      ipAddress,
      expiresAt,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        nickname: user.displayName,
        avatar: user.avatar,
        role: user.role,
      },
    };
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
}
