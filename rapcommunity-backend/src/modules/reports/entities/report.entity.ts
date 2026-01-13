import { Entity, Column, ManyToOne, JoinColumn, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum ReportTargetType {
  USER = 'user',
  POST = 'post',
  TRACK = 'track',
  COMMENT = 'comment',
}

export enum ReportReason {
  SPAM = 'spam',
  PORN = 'porn',
  VIOLENCE = 'violence',
  POLITICS = 'politics',
  FRAUD = 'fraud',
  INFRINGEMENT = 'infringement',
  ABUSE = 'abuse',
  MISINFORMATION = 'misinformation',
  OTHER = 'other',
}

export enum ReportStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  HANDLED = 'handled',
  IGNORED = 'ignored',
}

@Entity('reports')
export class Report {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'reporter_id' })
  reporterId: string;

  @Column({ name: 'target_type', type: 'enum', enum: ReportTargetType })
  targetType: ReportTargetType;

  @Index()
  @Column({ name: 'target_id' })
  targetId: string;

  @Column({ type: 'enum', enum: ReportReason })
  reason: ReportReason;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'evidence_urls', type: 'text', array: true, nullable: true })
  evidenceUrls: string[];

  @Index()
  @Column({ type: 'enum', enum: ReportStatus, default: ReportStatus.PENDING })
  status: ReportStatus;

  @Column({ name: 'handler_id', nullable: true })
  handlerId: string;

  @Column({ name: 'handle_action', length: 50, nullable: true })
  handleAction: string;

  @Column({ name: 'handle_note', type: 'text', nullable: true })
  handleNote: string;

  @Column({ name: 'handled_at', nullable: true })
  handledAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reporter_id' })
  reporter: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'handler_id' })
  handler: User;
}
