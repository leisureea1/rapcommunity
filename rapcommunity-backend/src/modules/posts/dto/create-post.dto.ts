import { IsString, IsUUID, IsOptional, IsBoolean, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePostDto {
  @ApiProperty({ description: '标题' })
  @IsString()
  @MaxLength(200)
  title: string;

  @ApiProperty({ description: '内容' })
  @IsString()
  content: string;

  @ApiProperty({ description: '分类ID' })
  @IsUUID()
  categoryId: string;

  @ApiPropertyOptional({ description: '是否匿名' })
  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;
}
