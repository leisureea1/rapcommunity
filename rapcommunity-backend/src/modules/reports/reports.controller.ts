import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';

@ApiTags('举报')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '提交举报' })
  async create(@Request() req, @Body() dto: CreateReportDto) {
    const report = await this.reportsService.create(req.user.id, dto);
    return { message: '举报已提交，我们会尽快处理', reportId: report.id };
  }

  @Get('reasons')
  @ApiOperation({ summary: '获取举报原因列表' })
  getReasons() {
    return this.reportsService.getReasons();
  }
}
