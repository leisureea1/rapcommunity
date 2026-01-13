import { Entity, Column, ManyToOne, JoinColumn, PrimaryGeneratedColumn } from 'typeorm';
import { Track } from './track.entity';

@Entity('track_tags')
export class TrackTag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'track_id' })
  trackId: string;

  @Column({ name: 'tag_name', length: 50 })
  tagName: string;

  @ManyToOne(() => Track)
  @JoinColumn({ name: 'track_id' })
  track: Track;
}
