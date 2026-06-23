import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PortalMedReminder, PortalPatient, PortalVital } from '../../entities';
import { SmartHMSModule } from '../../integrations/smarthms/smarthms.module';
import { MonitoringController } from './monitoring.controller';
import { MonitoringService } from './monitoring.service';

@Module({
  imports: [TypeOrmModule.forFeature([PortalVital, PortalMedReminder, PortalPatient]), SmartHMSModule],
  controllers: [MonitoringController],
  providers: [MonitoringService],
})
export class MonitoringModule {}
