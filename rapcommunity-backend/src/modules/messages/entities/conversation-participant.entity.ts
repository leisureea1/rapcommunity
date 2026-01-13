import { Entity, Column, ManyToOne, JoinColumn, PrimaryGeneratedColumn, Unique, Index } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Conversation } from './conversation.entity';

@Entity('conversation_participants')
@Unique(['conversationId', 'userId'])
export class ConversationParticipant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'conversation_id' })
  conversationId: string;

  @Index()
  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'unread_count', default: 0 })
  unreadCount: number;

  @Column({ name: 'is_deleted', default: false })
  isDeleted: boolean;

  @Column({ name: 'last_read_at', nullable: true })
  lastReadAt: Date;

  @ManyToOne(() => Conversation, (c) => c.participants)
  @JoinColumn({ name: 'conversation_id' })
  conversation: Conversation;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
