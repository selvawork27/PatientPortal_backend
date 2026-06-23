import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PortalDependent, PortalPatient } from '../../entities';
import { SmartHMSModule } from '../../integrations/smarthms/smarthms.module';
import { DependentsController } from './dependents.controller';
import { DependentsService } from './dependents.service';

@Module({
  imports: [TypeOrmModule.forFeature([PortalDependent, PortalPatient]), SmartHMSModule],
  controllers: [DependentsController],
  providers: [DependentsService],
})
export class DependentsModule {}
