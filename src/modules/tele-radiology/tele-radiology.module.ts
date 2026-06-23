import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PortalPatient } from '../../entities';
import { SimpliRadModule } from '../../integrations/simplirad/simplirad.module';
import { TeleRadiologyController } from './tele-radiology.controller';
import { TeleRadiologyService } from './tele-radiology.service';

@Module({
  imports: [TypeOrmModule.forFeature([PortalPatient]), SimpliRadModule],
  controllers: [TeleRadiologyController],
  providers: [TeleRadiologyService],
})
export class TeleRadiologyModule {}
