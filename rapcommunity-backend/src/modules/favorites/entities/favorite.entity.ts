import { Entity, Column, ManyToOne, JoinColumn, PrimaryGeneratedColumn, CreateDateColumn, Unique, Index } from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum FavoriteTargetType {
  POST = 'post',
  TRACK = 'track',
}

@Entity('favorites')
@Unique(['userId', 'targetType', 'targetId'])
export class Favorite {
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

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
