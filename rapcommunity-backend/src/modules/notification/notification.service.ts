import { Injectable } from '@nestjs/common';
import { EmailService } from './email.service';
import { SmsService } from './sms.service';

@Injectable()
export class NotificationService {
  constructor(
    private emailService: EmailService,
    private smsService: SmsService,
  ) {}

  async sendVerificationCode(target: string, code: string): Promise<boolean> {
    if (target.includes('@')) {
      return this.emailService.sendVerificationCode(target, code);
    } else {
      return this.smsService.sendVerificationCode(target, code);
    }
  }

  async sendPasswordReset(target: string, tokenOrCode: string): Promise<boolean> {
    if (target.includes('@')) {
      return this.emailService.sendPasswordReset(target, tokenOrCode);
    } else {
      return this.smsService.sendPasswordReset(target, tokenOrCode);
    }
  }
}
