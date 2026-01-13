import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'user@example.com', description: '账号（用户名/邮箱/手机号）' })
  @IsString()
  account: string;

  @ApiProperty({ example: 'Password123!', description: '密码' })
  @IsString()
  password: string;
}
