import { IsString, IsEnum, IsOptional, IsUUID, IsArray, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ReportTargetType, ReportReason } from '../entities/report.entity';

export class CreateReportDto {
  @ApiProperty({ enum: ReportTargetType, description: '举报目标类型' })
  @IsEnum(ReportTargetType)
  targetType: ReportTargetType;

  @ApiProperty({ description: '举报目标ID' })
  @IsUUID()
  targetId: string;

  @ApiProperty({ enum: ReportReason, description: '举报原因' })
  @IsEnum(ReportReason)
  reason: ReportReason;

  @ApiProperty({ description: '详细描述', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @ApiProperty({ description: '证据截图URL数组', required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  evidenceUrls?: string[];
}
