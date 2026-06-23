import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentPatient } from '../../common/decorators/current-patient.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPatientPayload } from '../../common/request-context';
import { TeleRadiologyDto } from '../shared-dto';
import { TeleRadiologyService } from './tele-radiology.service';

@ApiTags('TeleRadiology')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tele-radiology')
export class TeleRadiologyController {
  constructor(private readonly teleRadiology: TeleRadiologyService) {}

  @Post('request')
  request(@CurrentPatient() user: JwtPatientPayload, @Body() dto: TeleRadiologyDto) {
    return this.teleRadiology.request(user.patient_id, user.tenant_id, dto);
  }

  @Get('requests')
  list(@CurrentPatient() user: JwtPatientPayload) {
    return this.teleRadiology.list(user.patient_id, user.tenant_id);
  }
}
