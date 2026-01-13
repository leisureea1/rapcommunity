import { IsString, IsOptional, IsUUID, IsNumber, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CommentTargetType } from '../entities/comment.entity';

export class CreateCommentDto {
  @ApiProperty({ description: '评论内容' })
  @IsString()
  content: string;

  @ApiProperty({ enum: CommentTargetType, description: '目标类型', required: false })
  @IsOptional()
  @IsEnum(CommentTargetType)
  targetType?: CommentTargetType;

  @ApiProperty({ description: '目标ID', required: false })
  @IsOptional()
  @IsUUID()
  targetId?: string;

  @ApiProperty({ description: '父评论ID (回复评论时)', required: false })
  @IsOptional()
  @IsUUID()
  parentId?: string;

  @ApiProperty({ description: '回复的用户ID (楼中楼)', required: false })
  @IsOptional()
  @IsUUID()
  replyToUserId?: string;

  @ApiProperty({ description: '引用时间点(毫秒)', required: false })
  @IsOptional()
  @IsNumber()
  quoteTimeMs?: number;

  @ApiProperty({ description: '引用内容/歌词', required: false })
  @IsOptional()
  @IsString()
  quoteContent?: string;
}
