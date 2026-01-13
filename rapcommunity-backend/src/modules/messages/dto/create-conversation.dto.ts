import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateConversationDto {
  @ApiProperty({ description: '对方用户ID' })
  @IsUUID()
  userId: string;
}
