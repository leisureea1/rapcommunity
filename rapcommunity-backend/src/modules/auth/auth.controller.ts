import { Controller, Post, Get, Body, Delete, Param, Query, UseGuards, Request, HttpCode, HttpStatus, Ip, Headers, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { OAuthService } from './services/oauth.service';
import { VerificationService } from './services/verification.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { BindPhoneDto } from './dto/oauth.dto';
import { SendCodeDto } from './dto/send-code.dto';
import { OAuthProvider } from './entities/user-oauth-account.entity';

@ApiTags('认证')
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private oauthService: OAuthService,
    private verificationService: VerificationService,
    private configService: ConfigService,
  ) {}

  @Post('register')
  @ApiOperation({ summary: '用户注册' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '用户登录' })
  async login(
    @Request() req,
    @Body() loginDto: LoginDto,
    @Headers('user-agent') userAgent: string,
    @Ip() ip: string,
  ) {
    return this.authService.login(req.user, userAgent, ip);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '刷新令牌' })
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshTokens(refreshTokenDto.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: '退出登录' })
  async logout(@Request() req, @Body() body: RefreshTokenDto) {
    await this.authService.logout(req.user.id, body.refreshToken);
    return { message: '已退出登录' };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户信息' })
  async getMe(@Request() req) {
    return this.authService.getMe(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: '修改密码' })
  async changePassword(@Request() req, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.id, dto);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '忘记密码' })
  async forgotPassword(@Body() dto: ForgotPasswordDto, @Ip() ip: string) {
    return this.authService.forgotPassword(dto.email, dto.phone, ip);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '重置密码' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.token, dto.newPassword);
  }

  // ==================== 验证码 ====================

  @Post('send-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '发送验证码' })
  async sendCode(@Body() dto: SendCodeDto) {
    return this.verificationService.sendCode(dto.target, dto.type);
  }

  // ==================== 第三方登录 ====================

  @Get('wechat')
  @ApiOperation({ summary: '微信登录 - 获取授权URL' })
  async wechatAuth(@Query('state') state: string, @Res() res: Response) {
    const url = this.oauthService.getWechatAuthUrl(state);
    res.redirect(url);
  }

  @Get('wechat/callback')
  @ApiOperation({ summary: '微信登录回调' })
  async wechatCallback(@Query('code') code: string, @Res() res: Response) {
    const result = await this.oauthService.handleWechatCallback(code);
    await this.handleOAuthResult(result, res);
  }

  @Get('qq')
  @ApiOperation({ summary: 'QQ登录 - 获取授权URL' })
  async qqAuth(@Query('state') state: string, @Res() res: Response) {
    const url = this.oauthService.getQQAuthUrl(state);
    res.redirect(url);
  }

  @Get('qq/callback')
  @ApiOperation({ summary: 'QQ登录回调' })
  async qqCallback(@Query('code') code: string, @Res() res: Response) {
    const result = await this.oauthService.handleQQCallback(code);
    await this.handleOAuthResult(result, res);
  }

  @Post('oauth/bindphone')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '第三方登录后绑定手机号' })
  async bindPhone(@Body() dto: BindPhoneDto) {
    // 验证手机验证码
    this.verificationService.verify(dto.phone, 'bind', dto.code);
    
    const user = await this.oauthService.bindPhoneAndRegister(dto.oauthToken, dto.phone);
    return this.authService.login(user);
  }

  // ==================== 账号绑定管理 ====================

  @UseGuards(JwtAuthGuard)
  @Get('bindaccounts')
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取已绑定的第三方账号' })
  async getBoundAccounts(@Request() req) {
    return this.oauthService.getBoundAccounts(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('bindaccounts/:provider')
  @ApiBearerAuth()
  @ApiOperation({ summary: '绑定第三方账号 - 获取授权URL' })
  async bindOAuth(@Param('provider') provider: string, @Res() res: Response) {
    let url: string;
    if (provider === OAuthProvider.WECHAT) {
      url = this.oauthService.getWechatAuthUrl('bind');
    } else if (provider === OAuthProvider.QQ) {
      url = this.oauthService.getQQAuthUrl('bind');
    } else {
      res.status(400).json({ message: '不支持的平台' });
      return;
    }
    res.redirect(url);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('bindaccounts/:provider')
  @ApiBearerAuth()
  @ApiOperation({ summary: '解绑第三方账号' })
  async unbindOAuth(@Request() req, @Param('provider') provider: string) {
    await this.oauthService.unbindOAuth(req.user.id, provider as OAuthProvider);
    return { message: '解绑成功' };
  }

  // ==================== 登录设备管理 ====================

  @UseGuards(JwtAuthGuard)
  @Get('sessions')
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取登录设备列表' })
  async getSessions(@Request() req) {
    return this.authService.getSessions(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('sessions/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: '踢出指定设备' })
  async revokeSession(@Request() req, @Param('id') sessionId: string) {
    return this.authService.revokeSession(req.user.id, sessionId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('sessions')
  @ApiBearerAuth()
  @ApiOperation({ summary: '踢出所有其他设备' })
  async revokeOtherSessions(@Request() req, @Body() body: RefreshTokenDto) {
    return this.authService.revokeOtherSessions(req.user.id, body.refreshToken);
  }

  // ==================== 私有方法 ====================

  private async handleOAuthResult(result: any, res: Response) {
    const frontendUrl = this.configService.get('FRONTEND_URL', 'http://localhost:5173');
    
    if (result.needBindPhone) {
      // 需要绑定手机号，重定向到前端绑定页面
      res.redirect(`${frontendUrl}/oauth/bindphone?token=${result.oauthToken}`);
      return;
    }

    // 登录成功，生成 token 并重定向
    const tokens = await this.authService.login(result.user);
    res.redirect(
      `${frontendUrl}/oauth/success?accessToken=${tokens.accessToken}&refreshToken=${tokens.refreshToken}`
    );
  }
}
