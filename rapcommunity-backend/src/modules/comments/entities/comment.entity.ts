import { Entity, Column, ManyToOne, JoinColumn, Index, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum CommentStatus {
  NORMAL = 'normal',
  HIDDEN = 'hidden',
  DELETED = 'deleted',
}

export enum CommentTargetType {
  POST = 'post',
  TRACK = 'track',
}

@Entity('comments')
export class Comment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'target_type', length: 20 })
  targetType: string;

  @Index()
  @Column({ name: 'target_id' })
  targetId: string;

  @Index()
  @Column({ name: 'parent_id', nullable: true })
  parentId: string;

  @Column({ name: 'reply_to_user_id', nullable: true })
  replyToUserId: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'quote_time_ms', nullable: true })
  quoteTimeMs: number;

  @Column({ name: 'quote_content', type: 'text', nullable: true })
  quoteContent: string;

  @Column({ name: 'like_count', default: 0 })
  likeCount: number;

  @Column({ length: 20, default: 'normal' })
  status: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'deleted_at', nullable: true })
  deletedAt: Date;

  @ManyToOne(() => User, (user) => user.comments)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reply_to_user_id' })
  replyToUser: User;

  @ManyToOne(() => Comment)
  @JoinColumn({ name: 'parent_id' })
  parent: Comment;

  // 兼容旧代码
  get authorId(): string {
    return this.userId;
  }

  get author(): User {
    return this.user;
  }
}
