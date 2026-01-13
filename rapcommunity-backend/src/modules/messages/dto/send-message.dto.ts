import { IsString, IsOptional, IsEnum, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MessageType } from '../entities/message.entity';

export class SendMessageDto {
  @ApiProperty({ description: '消息内容' })
  @IsString()
  @MaxLength(2000)
  content: string;

  @ApiProperty({ enum: MessageType, description: '消息类型', required: false })
  @IsOptional()
  @IsEnum(MessageType)
  messageType?: MessageType = MessageType.TEXT;

  @ApiProperty({ description: '客户端临时ID (用于消息确认)', required: false })
  @IsOptional()
  @IsString()
  tempId?: string;
}
