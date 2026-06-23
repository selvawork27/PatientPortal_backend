import { Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentPatient } from '../../common/decorators/current-patient.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPatientPayload } from '../../common/request-context';
import { DateRangeQueryDto } from '../shared-dto';
import { RecordsService } from './records.service';

@ApiTags('Records')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('records')
export class RecordsController {
  constructor(private readonly records: RecordsService) {}

  @Get('labs')
  labs(@CurrentPatient() user: JwtPatientPayload, @Query() query: DateRangeQueryDto) {
    return this.records.labs(user.patient_id, user.tenant_id, query);
  }

  @Get('labs/:id')
  lab(@CurrentPatient() user: JwtPatientPayload, @Param('id') id: string) {
    return this.records.lab(user.patient_id, user.tenant_id, id);
  }

  @Get('labs/:id/pdf')
  labPdf(@Param('id') id: string) {
    return this.records.labPdf(id);
  }

  @Get('radiology')
  radiology(@CurrentPatient() user: JwtPatientPayload, @Query() query: DateRangeQueryDto) {
    return this.records.radiology(user.patient_id, user.tenant_id, query);
  }

  @Get('radiology/:id')
  radiologyById(@Param('id') id: string) {
    return this.records.radiologyById(id);
  }

  @Get('discharge')
  discharge(@CurrentPatient() user: JwtPatientPayload) {
    return this.records.discharge(user.patient_id, user.tenant_id);
  }

  @Get('discharge/:id/pdf')
  dischargePdf(@Param('id') id: string) {
    return this.records.dischargePdf(id);
  }

  @Get('prescriptions')
  prescriptions(@CurrentPatient() user: JwtPatientPayload, @Query('status') status?: string) {
    return this.records.prescriptions(user.patient_id, user.tenant_id, status);
  }

  @Get('consultations')
  consultations(@CurrentPatient() user: JwtPatientPayload) {
    return this.records.consultations(user.patient_id, user.tenant_id);
  }

  @Post('prescriptions/:id/repeat-request')
  repeat(@CurrentPatient() user: JwtPatientPayload, @Param('id') id: string) {
    return this.records.repeat(user.patient_id, user.tenant_id, id);
  }

  @Get('summary')
  summary(@CurrentPatient() user: JwtPatientPayload) {
    return this.records.summary(user.patient_id, user.tenant_id);
  }
}
