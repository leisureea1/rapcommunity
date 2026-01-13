import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    const host = this.configService.get('MAIL_HOST');
    if (host) {
      this.transporter = nodemailer.createTransport({
        host,
        port: this.configService.get('MAIL_PORT', 465),
        secure: true,
        auth: {
          user: this.configService.get('MAIL_USER'),
          pass: this.configService.get('MAIL_PASSWORD'),
        },
      });
    }
  }

  async send(options: EmailOptions): Promise<boolean> {
    if (!this.transporter) {
      this.logger.warn('邮件服务未配置，跳过发送');
      this.logger.debug(`[模拟发送] To: ${options.to}, Subject: ${options.subject}`);
      return true;
    }

    try {
      await this.transporter.sendMail({
        from: this.configService.get('MAIL_FROM', 'RapCommunity <noreply@example.com>'),
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });
      this.logger.log(`邮件发送成功: ${options.to}`);
      return true;
    } catch (error) {
      this.logger.error(`邮件发送失败: ${error.message}`);
      return false;
    }
  }

  async sendPasswordReset(email: string, token: string, resetUrl?: string): Promise<boolean> {
    const url = resetUrl || `${this.configService.get('FRONTEND_URL', 'http://localhost:5173')}/reset-password?token=${token}`;
    
    return this.send({
      to: email,
      subject: '【RapCommunity】重置密码',
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: sans-serif;">
          <h2 style="color: #333;">重置密码</h2>
          <p>您正在重置 RapCommunity 账号密码，请点击下方链接完成重置：</p>
          <p style="margin: 20px 0;">
            <a href="${url}" style="background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
              重置密码
            </a>
          </p>
          <p style="color: #666; font-size: 14px;">链接有效期为15分钟，如非本人操作请忽略此邮件。</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #999; font-size: 12px;">RapCommunity - 中文说唱社区</p>
        </div>
      `,
    });
  }

  async sendVerificationCode(email: string, code: string): Promise<boolean> {
    return this.send({
      to: email,
      subject: '【RapCommunity】验证码',
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: sans-serif;">
          <h2 style="color: #333;">验证码</h2>
          <p>您的验证码是：</p>
          <p style="font-size: 32px; font-weight: bold; color: #6366f1; letter-spacing: 4px; margin: 20px 0;">${code}</p>
          <p style="color: #666; font-size: 14px;">验证码有效期为5分钟，如非本人操作请忽略此邮件。</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #999; font-size: 12px;">RapCommunity - 中文说唱社区</p>
        </div>
      `,
    });
  }
}
