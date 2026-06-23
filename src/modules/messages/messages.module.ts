import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PortalMessage, PortalMessageThread } from '../../entities';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';

@Module({
  imports: [TypeOrmModule.forFeature([PortalMessageThread, PortalMessage])],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}
