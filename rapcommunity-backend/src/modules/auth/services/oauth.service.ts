import { Injectable, BadRequestException, UnauthorizedException, ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { UserOAuthAccount, OAuthProvider } from '../entities/user-oauth-account.entity';
import { User } from '../../users/entities/user.entity';
import { UsersService } from '../../users/users.service';

export interface OAuthUserInfo {
  provider: OAuthProvider;
  providerUserId: string;
  unionId?: string;
  nickname?: string;
  avatarUrl?: string;
  accessToken?: string;
  refreshToken?: string;
  expiresIn?: number;
  rawData?: Record<string, any>;
}

@Injectable()
export class OAuthService {
  constructor(
    private configService: ConfigService,
    private jwtService: JwtService,
    private usersService: UsersService,
    @InjectRepository(UserOAuthAccount)
    private oauthAccountRepository: Repository<UserOAuthAccount>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // 获取微信授权 URL
  getWechatAuthUrl(state?: string): string {
    const appId = this.configService.get('WECHAT_APP_ID');
    const redirectUri = encodeURIComponent(
      `${this.configService.get('OAUTH_CALLBACK_BASE_URL')}/api/auth/wechat/callback`
    );
    const stateParam = state || crypto.randomBytes(16).toString('hex');
    
    return `https://open.weixin.qq.com/connect/qrconnect?appid=${appId}&redirect_uri=${redirectUri}&response_type=code&scope=snsapi_login&state=${stateParam}#wechat_redirect`;
  }

  // 获取 QQ 授权 URL
  getQQAuthUrl(state?: string): string {
    const appId = this.configService.get('QQ_APP_ID');
    const redirectUri = encodeURIComponent(
      `${this.configService.get('OAUTH_CALLBACK_BASE_URL')}/api/auth/qq/callback`
    );
    const stateParam = state || crypto.randomBytes(16).toString('hex');
    
    return `https://graph.qq.com/oauth2.0/authorize?client_id=${appId}&redirect_uri=${redirectUri}&response_type=code&scope=get_user_info&state=${stateParam}`;
  }

  // 微信登录回调处理
  async handleWechatCallback(code: string): Promise<{ user?: User; oauthToken?: string; needBindPhone: boolean }> {
    const userInfo = await this.getWechatUserInfo(code);
    return this.handleOAuthLogin(userInfo);
  }

  // QQ 登录回调处理
  async handleQQCallback(code: string): Promise<{ user?: User; oauthToken?: string; needBindPhone: boolean }> {
    const userInfo = await this.getQQUserInfo(code);
    return this.handleOAuthLogin(userInfo);
  }

  // 通用 OAuth 登录处理
  private async handleOAuthLogin(userInfo: OAuthUserInfo): Promise<{ user?: User; oauthToken?: string; needBindPhone: boolean }> {
    // 查找是否已绑定账号
    const existingOAuth = await this.oauthAccountRepository.findOne({
      where: {
        provider: userInfo.provider,
        providerUserId: userInfo.providerUserId,
      },
      relations: ['user'],
    });

    if (existingOAuth && existingOAuth.user) {
      // 已绑定，更新 token 信息
      await this.updateOAuthTokens(existingOAuth.id, userInfo);
      return { user: existingOAuth.user, needBindPhone: false };
    }

    // 未绑定，生成临时 token 让用户绑定手机号
    const oauthToken = this.jwtService.sign(
      { oauthInfo: userInfo, type: 'oauth_bind' },
      { expiresIn: '10m' }
    );

    return { oauthToken, needBindPhone: true };
  }

  // 绑定手机号完成注册
  async bindPhoneAndRegister(oauthToken: string, phone: string): Promise<User> {
    let payload: any;
    try {
      payload = this.jwtService.verify(oauthToken);
    } catch {
      throw new UnauthorizedException('OAuth 令牌无效或已过期');
    }

    if (payload.type !== 'oauth_bind') {
      throw new BadRequestException('无效的令牌类型');
    }

    const userInfo: OAuthUserInfo = payload.oauthInfo;

    // 检查手机号是否已注册
    const existingUser = await this.usersService.findByPhone(phone);
    if (existingUser) {
      // 手机号已存在，绑定到现有账号
      await this.bindOAuthToUser(existingUser.id, userInfo);
      return existingUser;
    }

    // 创建新用户
    const username = `user_${crypto.randomBytes(4).toString('hex')}`;
    const user = await this.userRepository.save({
      username,
      phone,
      nickname: userInfo.nickname,
      avatar: userInfo.avatarUrl,
    });

    // 绑定 OAuth 账号
    await this.bindOAuthToUser(user.id, userInfo);

    return user;
  }

  // 绑定 OAuth 到已有用户
  async bindOAuthToUser(userId: string, userInfo: OAuthUserInfo): Promise<UserOAuthAccount> {
    // 检查是否已绑定该平台
    const existing = await this.oauthAccountRepository.findOne({
      where: { userId, provider: userInfo.provider },
    });

    if (existing) {
      throw new ConflictException(`已绑定${this.getProviderName(userInfo.provider)}账号`);
    }

    // 检查该第三方账号是否已被其他用户绑定
    const boundToOther = await this.oauthAccountRepository.findOne({
      where: {
        provider: userInfo.provider,
        providerUserId: userInfo.providerUserId,
      },
    });

    if (boundToOther) {
      throw new ConflictException('该第三方账号已被其他用户绑定');
    }

    const tokenExpiresAt = userInfo.expiresIn
      ? new Date(Date.now() + userInfo.expiresIn * 1000)
      : undefined;

    const oauthAccount = this.oauthAccountRepository.create({
      userId,
      provider: userInfo.provider,
      providerUserId: userInfo.providerUserId,
      providerUnionid: userInfo.unionId,
      nickname: userInfo.nickname,
      avatarUrl: userInfo.avatarUrl,
      accessToken: userInfo.accessToken,
      refreshToken: userInfo.refreshToken,
      tokenExpiresAt,
      rawData: userInfo.rawData,
    });

    return this.oauthAccountRepository.save(oauthAccount);
  }

  // 解绑第三方账号
  async unbindOAuth(userId: string, provider: OAuthProvider): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    
    // 检查是否有其他登录方式
    const oauthAccounts = await this.oauthAccountRepository.count({ where: { userId } });
    const hasPassword = !!user?.passwordHash;
    const hasPhone = !!user?.phone;
    const hasEmail = !!user?.email;

    if (oauthAccounts <= 1 && !hasPassword && !hasPhone && !hasEmail) {
      throw new BadRequestException('至少保留一种登录方式');
    }

    const result = await this.oauthAccountRepository.delete({ userId, provider });
    if (result.affected === 0) {
      throw new BadRequestException(`未绑定${this.getProviderName(provider)}账号`);
    }
  }

  // 获取已绑定的第三方账号
  async getBoundAccounts(userId: string): Promise<{ provider: OAuthProvider; nickname: string; boundAt: Date }[]> {
    const accounts = await this.oauthAccountRepository.find({
      where: { userId },
      select: ['provider', 'nickname', 'createdAt'],
    });

    return accounts.map((a) => ({
      provider: a.provider,
      nickname: a.nickname,
      boundAt: a.createdAt,
    }));
  }

  // 获取微信用户信息
  private async getWechatUserInfo(code: string): Promise<OAuthUserInfo> {
    const appId = this.configService.get('WECHAT_APP_ID');
    const appSecret = this.configService.get('WECHAT_APP_SECRET');

    // 获取 access_token
    const tokenUrl = `https://api.weixin.qq.com/sns/oauth2/access_token?appid=${appId}&secret=${appSecret}&code=${code}&grant_type=authorization_code`;
    const tokenRes = await fetch(tokenUrl);
    const tokenData = await tokenRes.json();

    if (tokenData.errcode) {
      throw new BadRequestException(`微信授权失败: ${tokenData.errmsg}`);
    }

    // 获取用户信息
    const userUrl = `https://api.weixin.qq.com/sns/userinfo?access_token=${tokenData.access_token}&openid=${tokenData.openid}`;
    const userRes = await fetch(userUrl);
    const userData = await userRes.json();

    if (userData.errcode) {
      throw new BadRequestException(`获取微信用户信息失败: ${userData.errmsg}`);
    }

    return {
      provider: OAuthProvider.WECHAT,
      providerUserId: tokenData.openid,
      unionId: tokenData.unionid,
      nickname: userData.nickname,
      avatarUrl: userData.headimgurl,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresIn: tokenData.expires_in,
      rawData: userData,
    };
  }

  // 获取 QQ 用户信息
  private async getQQUserInfo(code: string): Promise<OAuthUserInfo> {
    const appId = this.configService.get('QQ_APP_ID');
    const appKey = this.configService.get('QQ_APP_KEY');
    const redirectUri = `${this.configService.get('OAUTH_CALLBACK_BASE_URL')}/api/auth/qq/callback`;

    // 获取 access_token
    const tokenUrl = `https://graph.qq.com/oauth2.0/token?grant_type=authorization_code&client_id=${appId}&client_secret=${appKey}&code=${code}&redirect_uri=${encodeURIComponent(redirectUri)}&fmt=json`;
    const tokenRes = await fetch(tokenUrl);
    const tokenData = await tokenRes.json();

    if (tokenData.error) {
      throw new BadRequestException(`QQ授权失败: ${tokenData.error_description}`);
    }

    // 获取 openid
    const openidUrl = `https://graph.qq.com/oauth2.0/me?access_token=${tokenData.access_token}&fmt=json`;
    const openidRes = await fetch(openidUrl);
    const openidData = await openidRes.json();

    if (openidData.error) {
      throw new BadRequestException(`获取QQ OpenID失败: ${openidData.error_description}`);
    }

    // 获取用户信息
    const userUrl = `https://graph.qq.com/user/get_user_info?access_token=${tokenData.access_token}&oauth_consumer_key=${appId}&openid=${openidData.openid}`;
    const userRes = await fetch(userUrl);
    const userData = await userRes.json();

    if (userData.ret !== 0) {
      throw new BadRequestException(`获取QQ用户信息失败: ${userData.msg}`);
    }

    return {
      provider: OAuthProvider.QQ,
      providerUserId: openidData.openid,
      unionId: openidData.unionid,
      nickname: userData.nickname,
      avatarUrl: userData.figureurl_qq_2 || userData.figureurl_qq_1,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresIn: tokenData.expires_in,
      rawData: userData,
    };
  }

  private async updateOAuthTokens(oauthId: string, userInfo: OAuthUserInfo): Promise<void> {
    const tokenExpiresAt = userInfo.expiresIn
      ? new Date(Date.now() + userInfo.expiresIn * 1000)
      : undefined;

    await this.oauthAccountRepository.update(oauthId, {
      accessToken: userInfo.accessToken,
      refreshToken: userInfo.refreshToken,
      tokenExpiresAt,
      nickname: userInfo.nickname,
      avatarUrl: userInfo.avatarUrl,
    });
  }

  private getProviderName(provider: OAuthProvider): string {
    const names = {
      [OAuthProvider.WECHAT]: '微信',
      [OAuthProvider.QQ]: 'QQ',
      [OAuthProvider.WEIBO]: '微博',
      [OAuthProvider.APPLE]: 'Apple',
    };
    return names[provider] || provider;
  }
}
