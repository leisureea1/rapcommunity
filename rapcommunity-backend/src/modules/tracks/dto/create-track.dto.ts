import { IsString, IsOptional, IsArray, IsInt, IsEnum, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SourceType, TrackVisibility } from '../entities/track.entity';

export class CreateTrackDto {
  @ApiProperty({ description: '标题' })
  @IsString()
  @MaxLength(200)
  title: string;

  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: '音频URL' })
  @IsOptional()
  @IsString()
  audioUrl?: string;

  @ApiPropertyOptional({ description: '视频URL' })
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiPropertyOptional({ description: '封面URL' })
  @IsOptional()
  @IsString()
  coverUrl?: string;

  @ApiPropertyOptional({ description: '歌词' })
  @IsOptional()
  @IsString()
  lyrics?: string;

  @ApiPropertyOptional({ description: '时长(秒)' })
  @IsOptional()
  @IsInt()
  duration?: number;

  @ApiPropertyOptional({ description: 'BPM' })
  @IsOptional()
  @IsInt()
  bpm?: number;

  @ApiPropertyOptional({ description: '标签' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: '来源类型', enum: SourceType })
  @IsOptional()
  @IsEnum(SourceType)
  sourceType?: SourceType;

  @ApiPropertyOptional({ description: '外部平台' })
  @IsOptional()
  @IsString()
  externalPlatform?: string;

  @ApiPropertyOptional({ description: '外部链接' })
  @IsOptional()
  @IsString()
  externalUrl?: string;

  @ApiPropertyOptional({ description: '可见性', enum: TrackVisibility })
  @IsOptional()
  @IsEnum(TrackVisibility)
  visibility?: TrackVisibility;
}
