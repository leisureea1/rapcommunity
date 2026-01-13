import { Entity, Column, OneToOne, JoinColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('user_preferences')
export class UserPreference {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', unique: true })
  userId: string;

  @Column({ name: 'dark_mode', default: false })
  darkMode: boolean;

  @Column({ name: 'notify_like', default: true })
  notifyLike: boolean;

  @Column({ name: 'notify_comment', default: true })
  notifyComment: boolean;

  @Column({ name: 'notify_follow', default: true })
  notifyFollow: boolean;

  @Column({ name: 'notify_mention', default: true })
  notifyMention: boolean;

  @Column({ name: 'notify_system', default: true })
  notifySystem: boolean;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
