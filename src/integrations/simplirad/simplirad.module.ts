import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { SimpliRadService } from './simplirad.service';

@Module({
  imports: [HttpModule],
  providers: [SimpliRadService],
  exports: [SimpliRadService],
})
export class SimpliRadModule {}
