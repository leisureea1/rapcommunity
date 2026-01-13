import { IsOptional, IsNumber, IsString, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class QueryTrackDto {
  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number = 1;

  @ApiProperty({ required: false, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number = 20;

  @ApiProperty({ required: false, description: '排序: latest, popular, plays' })
  @IsOptional()
  @IsString()
  sort?: 'latest' | 'popular' | 'plays' = 'latest';

  @ApiProperty({ required: false, description: '标签筛选' })
  @IsOptional()
  @IsString()
  tag?: string;

  @ApiProperty({ required: false, description: '搜索关键词' })
  @IsOptional()
  @IsString()
  keyword?: string;
}
