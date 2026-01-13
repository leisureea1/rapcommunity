import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface SmsOptions {
  phone: string;
  templateCode: string;
  templateParams: Record<string, string>;
}

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private client: any = null;

  constructor(private configService: ConfigService) {
    this.initClient();
  }

  private async initClient() {
    const accessKeyId = this.configService.get('SMS_ACCESS_KEY_ID');
    if (!accessKeyId) {
      this.logger.warn('阿里云短信服务未配置，将使用模拟发送');
      return;
    }

    try {
      // 使用 require 动态加载，避免 TypeScript 编译错误
      // 需要安装: npm install @alicloud/dysmsapi20170525 @alicloud/openapi-client
      const Dysmsapi = require('@alicloud/dysmsapi20170525');
      const OpenApi = require('@alicloud/openapi-client');

      const config = new OpenApi.Config({
        accessKeyId,
        accessKeySecret: this.configService.get('SMS_ACCESS_KEY_SECRET'),
        endpoint: 'dysmsapi.aliyuncs.com',
      });

      this.client = new Dysmsapi.default(config);
      this.logger.log('阿里云短信服务初始化成功');
    } catch (error) {
      this.logger.warn('阿里云 SDK 未安装，短信功能将使用模拟发送');
      this.logger.warn('如需启用短信功能，请运行: npm install @alicloud/dysmsapi20170525 @alicloud/openapi-client');
    }
  }

  async send(options: SmsOptions): Promise<boolean> {
    if (!this.client) {
      this.logger.warn('短信服务未配置，跳过发送');
      this.logger.debug(`[模拟发送] Phone: ${options.phone}, Params: ${JSON.stringify(options.templateParams)}`);
      return true;
    }

    try {
      const Dysmsapi = require('@alicloud/dysmsapi20170525');
      const request = new Dysmsapi.SendSmsRequest({
        phoneNumbers: options.phone,
        signName: this.configService.get('SMS_SIGN_NAME', '说唱社区'),
        templateCode: options.templateCode,
        templateParam: JSON.stringify(options.templateParams),
      });

      const response = await this.client.sendSms(request);
      
      if (response.body.code === 'OK') {
        this.logger.log(`短信发送成功: ${options.phone}`);
        return true;
      } else {
        this.logger.error(`短信发送失败: ${response.body.message}`);
        return false;
      }
    } catch (error) {
      this.logger.error(`短信发送异常: ${error.message}`);
      return false;
    }
  }

  async sendVerificationCode(phone: string, code: string): Promise<boolean> {
    return this.send({
      phone,
      templateCode: this.configService.get('SMS_TEMPLATE_CODE', 'SMS_123456789'),
      templateParams: { code },
    });
  }

  async sendPasswordReset(phone: string, code: string): Promise<boolean> {
    return this.send({
      phone,
      templateCode: this.configService.get('SMS_RESET_TEMPLATE_CODE', 'SMS_123456790'),
      templateParams: { code },
    });
  }
}
