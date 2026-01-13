import { IsString, IsEnum, ValidateIf, IsEmail, IsMobilePhone } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum CodeType {
  REGISTER = 'register',
  LOGIN = 'login',
  RESET = 'reset',
  BIND = 'bind',
}

export class SendCodeDto {
  @ApiProperty({ description: '邮箱或手机号' })
  @IsString()
  target: string;

  @ApiProperty({ enum: CodeType, description: '验证码类型' })
  @IsEnum(CodeType)
  type: CodeType;
}

export class VerifyCodeDto {
  @ApiProperty({ description: '邮箱或手机号' })
  @IsString()
  target: string;

  @ApiProperty({ description: '验证码' })
  @IsString()
  code: string;

  @ApiProperty({ enum: CodeType, description: '验证码类型' })
  @IsEnum(CodeType)
  type: CodeType;
}
