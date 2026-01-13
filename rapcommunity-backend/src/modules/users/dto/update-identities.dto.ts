import { IsArray, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateIdentitiesDto {
  @ApiProperty({ description: '身份标签列表', type: [String] })
  @IsArray()
  @IsString({ each: true })
  identities: string[];

  @ApiProperty({ description: '主要身份', required: false })
  @IsOptional()
  @IsString()
  primaryIdentity?: string;
}
