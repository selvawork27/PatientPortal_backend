import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PortalDocument, PortalPatient } from '../../entities';
import { SmartHMSModule } from '../../integrations/smarthms/smarthms.module';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';

@Module({
  imports: [TypeOrmModule.forFeature([PortalDocument, PortalPatient]), SmartHMSModule],
  controllers: [DocumentsController],
  providers: [DocumentsService],
})
export class DocumentsModule {}
