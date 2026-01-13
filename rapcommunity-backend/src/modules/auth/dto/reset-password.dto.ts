import { IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({ description: '重置令牌' })
  @IsString()
  token: string;

  @ApiProperty({ example: 'NewPassword123!', description: '新密码' })
  @IsString()
  @MinLength(8, { message: '密码至少8位' })
  @MaxLength(50)
  newPassword: string;
}
