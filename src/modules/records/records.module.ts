import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PortalAppointment, PortalPatient } from '../../entities';
import { SimpliRadModule } from '../../integrations/simplirad/simplirad.module';
import { SmartHMSModule } from '../../integrations/smarthms/smarthms.module';
import { RecordsController } from './records.controller';
import { RecordsService } from './records.service';

@Module({
  imports: [TypeOrmModule.forFeature([PortalPatient, PortalAppointment]), SmartHMSModule, SimpliRadModule],
  controllers: [RecordsController],
  providers: [RecordsService],
})
export class RecordsModule {}
