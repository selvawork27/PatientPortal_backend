import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PortalConsent } from '../../entities';
import { ConsentController } from './consent.controller';
import { ConsentService } from './consent.service';

@Module({
  imports: [TypeOrmModule.forFeature([PortalConsent])],
  controllers: [ConsentController],
  providers: [ConsentService],
})
export class ConsentModule {}
