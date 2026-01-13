import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LikesService } from './likes.service';
import { Like } from './entities/like.entity';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Like]),
    NotificationsModule,
  ],
  providers: [LikesService],
  exports: [LikesService],
})
export class LikesModule {}
