import { Entity, Column, ManyToOne, JoinColumn, PrimaryGeneratedColumn, CreateDateColumn, Unique } from 'typeorm';
import { User } from './user.entity';

export enum UserIdentity {
  RAPPER = 'rapper',
  PRODUCER = 'producer',
  DJ = 'dj',
  LISTENER = 'listener',
  PHOTOGRAPHER = 'photographer',
  EDITOR = 'editor',
}

@Entity('user_identities')
@Unique(['userId', 'identity'])
export class UserIdentityEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ length: 20 })
  identity: string;

  @Column({ name: 'is_primary', default: false })
  isPrimary: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
