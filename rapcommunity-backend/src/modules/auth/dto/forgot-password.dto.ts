import { IsEmail, IsOptional, IsString, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'user@example.com', description: '邮箱', required: false })
  @ValidateIf((o) => !o.phone)
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email?: string;

  @ApiProperty({ example: '13800138000', description: '手机号', required: false })
  @ValidateIf((o) => !o.email)
  @IsString()
  phone?: string;
}
