import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PortalPatient, PortalPayment } from '../../entities';
import { SmartHMSModule } from '../../integrations/smarthms/smarthms.module';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';

@Module({
  imports: [TypeOrmModule.forFeature([PortalPatient, PortalPayment]), SmartHMSModule],
  controllers: [BillingController],
  providers: [BillingService],
})
export class BillingModule {}
