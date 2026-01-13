import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NotificationService } from '../../notification/notification.service';

interface VerificationCode {
  code: string;
  expiresAt: number;
  attempts: number;
}

@Injectable()
export class VerificationService {
  // 内存存储，生产环境应使用 Redis
  private codes = new Map<string, VerificationCode>();
  private readonly maxAttempts = 5;
  private readonly codeExpiry = 5 * 60 * 1000; // 5分钟
  private readonly sendInterval = 60 * 1000; // 60秒发送间隔

  constructor(
    private configService: ConfigService,
    private notificationService: NotificationService,
  ) {}

  // 发送验证码
  async sendCode(target: string, type: 'register' | 'login' | 'reset' | 'bind'): Promise<{ message: string }> {
    const key = `${type}:${target}`;
    const existing = this.codes.get(key);

    // 检查发送频率
    if (existing && Date.now() - (existing.expiresAt - this.codeExpiry) < this.sendInterval) {
      throw new BadRequestException('发送太频繁，请稍后再试');
    }

    // 生成6位验证码
    const code = Math.random().toString().slice(2, 8);

    // 存储验证码
    this.codes.set(key, {
      code,
      expiresAt: Date.now() + this.codeExpiry,
      attempts: 0,
    });

    // 发送验证码
    const sent = await this.notificationService.sendVerificationCode(target, code);
    
    if (!sent && this.configService.get('NODE_ENV') === 'production') {
      throw new BadRequestException('验证码发送失败，请稍后重试');
    }

    // 开发环境返回验证码方便测试
    if (this.configService.get('NODE_ENV') === 'development') {
      return { message: '验证码已发送', code } as any;
    }

    return { message: '验证码已发送' };
  }

  // 验证验证码
  verify(target: string, type: string, code: string): boolean {
    const key = `${type}:${target}`;
    const stored = this.codes.get(key);

    if (!stored) {
      throw new BadRequestException('请先获取验证码');
    }

    if (Date.now() > stored.expiresAt) {
      this.codes.delete(key);
      throw new BadRequestException('验证码已过期');
    }

    if (stored.attempts >= this.maxAttempts) {
      this.codes.delete(key);
      throw new BadRequestException('验证码错误次数过多，请重新获取');
    }

    if (stored.code !== code) {
      stored.attempts++;
      throw new BadRequestException('验证码错误');
    }

    // 验证成功，删除验证码
    this.codes.delete(key);
    return true;
  }

  // 清理过期验证码 (可以用定时任务调用)
  cleanup(): void {
    const now = Date.now();
    for (const [key, value] of this.codes.entries()) {
      if (now > value.expiresAt) {
        this.codes.delete(key);
      }
    }
  }
}
