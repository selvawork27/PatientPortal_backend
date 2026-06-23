import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { SmartHMSService } from './smarthms.service';

@Module({
  imports: [HttpModule],
  providers: [SmartHMSService],
  exports: [SmartHMSService],
})
export class SmartHMSModule {}
