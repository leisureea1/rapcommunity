import { Entity, Column, ManyToOne, JoinColumn, Index, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum SourceType {
  UPLOAD = 'upload',
  EXTERNAL = 'external',
}

export enum TrackVisibility {
  PUBLIC = 'public',
  FOLLOWERS = 'followers',
  PRIVATE = 'private',
}

export enum ProcessingStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  READY = 'ready',
  FAILED = 'failed',
}

export enum TrackStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  PUBLISHED = 'published',
  REJECTED = 'rejected',
  HIDDEN = 'hidden',
}

@Entity('tracks')
export class Track {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'user_id' })
  userId: string;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'cover_url', type: 'text', nullable: true })
  coverUrl: string;

  @Column({ name: 'source_type', length: 20, default: 'upload' })
  sourceType: string;

  @Column({ name: 'audio_url', type: 'text', nullable: true })
  audioUrl: string;

  @Column({ name: 'video_url', type: 'text', nullable: true })
  videoUrl: string;

  @Column({ name: 'external_platform', length: 50, nullable: true })
  externalPlatform: string;

  @Column({ name: 'external_url', type: 'text', nullable: true })
  externalUrl: string;

  @Column({ type: 'text', nullable: true })
  lyrics: string;

  @Column({ nullable: true })
  duration: number;

  @Column({ nullable: true })
  bpm: number;

  @Column({ name: 'play_count', default: 0 })
  playCount: number;

  @Column({ name: 'like_count', default: 0 })
  likeCount: number;

  @Column({ name: 'comment_count', default: 0 })
  commentCount: number;

  @Column({ name: 'processing_status', length: 20, default: 'pending' })
  processingStatus: string;

  @Column({ length: 20, default: 'public' })
  visibility: string;

  @Column({ name: 'is_recommended', default: false })
  isRecommended: boolean;

  @Index()
  @Column({ length: 20, default: 'published' })
  status: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'deleted_at', nullable: true })
  deletedAt: Date;

  @Column({ name: 'deleted_by', nullable: true })
  deletedBy: string;

  @Column({ name: 'delete_reason', length: 255, nullable: true })
  deleteReason: string;

  @ManyToOne(() => User, (user) => user.tracks)
  @JoinColumn({ name: 'user_id' })
  user: User;

  // 兼容旧代码
  get authorId(): string {
    return this.userId;
  }

  get author(): User {
    return this.user;
  }

  // tags 需要从 track_tags 表查询，这里提供占位
  tags?: string[];
}
