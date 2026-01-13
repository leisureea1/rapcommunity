import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Report, ReportReason, ReportTargetType } from './entities/report.entity';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report)
    private reportsRepository: Repository<Report>,
  ) {}

  // 提交举报
  async create(reporterId: string, dto: CreateReportDto): Promise<Report> {
    // 检查是否已举报过
    const existing = await this.reportsRepository.findOne({
      where: {
        reporterId,
        targetType: dto.targetType,
        targetId: dto.targetId,
      },
    });

    if (existing) {
      throw new BadRequestException('您已举报过该内容，请等待处理');
    }

    // 不能举报自己
    if (dto.targetType === ReportTargetType.USER && dto.targetId === reporterId) {
      throw new BadRequestException('不能举报自己');
    }

    const report = this.reportsRepository.create({
      reporterId,
      ...dto,
    });

    return this.reportsRepository.save(report);
  }

  // 获取举报原因列表
  getReasons() {
    return [
      { value: ReportReason.SPAM, label: '垃圾广告', description: '包含垃圾信息或广告推广' },
      { value: ReportReason.PORN, label: '色情低俗', description: '包含色情、低俗内容' },
      { value: ReportReason.VIOLENCE, label: '暴力血腥', description: '包含暴力、血腥内容' },
      { value: ReportReason.POLITICS, label: '政治敏感', description: '包含政治敏感内容' },
      { value: ReportReason.FRAUD, label: '欺诈骗钱', description: '涉嫌欺诈或诈骗' },
      { value: ReportReason.INFRINGEMENT, label: '侵权抄袭', description: '侵犯他人版权或抄袭' },
      { value: ReportReason.ABUSE, label: '人身攻击', description: '包含辱骂、人身攻击' },
      { value: ReportReason.MISINFORMATION, label: '虚假信息', description: '散布虚假、不实信息' },
      { value: ReportReason.OTHER, label: '其他', description: '其他违规行为' },
    ];
  }

  // 获取用户的举报记录
  async getUserReports(reporterId: string, page = 1, limit = 20) {
    const [items, total] = await this.reportsRepository.findAndCount({
      where: { reporterId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total, page, limit };
  }
}
