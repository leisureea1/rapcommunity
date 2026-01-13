import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { OAuthProvider } from '../entities/user-oauth-account.entity';

export class OAuthCallbackDto {
  @ApiProperty({ description: '授权码' })
  @IsString()
  code: string;

  @ApiProperty({ description: '状态参数', required: false })
  @IsOptional()
  @IsString()
  state?: string;
}

export class BindPhoneDto {
  @ApiProperty({ description: '手机号' })
  @IsString()
  phone: string;

  @ApiProperty({ description: '验证码' })
  @IsString()
  code: string;

  @ApiProperty({ description: 'OAuth临时令牌' })
  @IsString()
  oauthToken: string;
}

export class UnbindOAuthDto {
  @ApiProperty({ enum: OAuthProvider, description: '第三方平台' })
  @IsEnum(OAuthProvider)
  provider: OAuthProvider;
}
