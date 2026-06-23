import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentPatient } from '../../common/decorators/current-patient.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPatientPayload } from '../../common/request-context';
import { DateRangeQueryDto, ReminderDto, VitalDto } from '../shared-dto';
import { MonitoringService } from './monitoring.service';

@ApiTags('Monitoring')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('monitoring')
export class MonitoringController {
  constructor(private readonly monitoring: MonitoringService) {}

  @Post('vitals')
  createVital(@CurrentPatient() user: JwtPatientPayload, @Body() dto: VitalDto) {
    return this.monitoring.createVital(user.patient_id, user.tenant_id, dto);
  }

  @Get('vitals')
  listVitals(@CurrentPatient() user: JwtPatientPayload, @Query() query: DateRangeQueryDto, @Query('type') type?: string) {
    return this.monitoring.listVitals(user.patient_id, user.tenant_id, { ...query, type });
  }

  @Post('reminders')
  createReminder(@CurrentPatient() user: JwtPatientPayload, @Body() dto: ReminderDto) {
    return this.monitoring.createReminder(user.patient_id, user.tenant_id, dto);
  }

  @Get('reminders')
  reminders(@CurrentPatient() user: JwtPatientPayload) {
    return this.monitoring.remindersList(user.patient_id, user.tenant_id);
  }

  @Patch('reminders/:id/dose')
  dose(@Param('id') id: string) {
    return this.monitoring.dose(id);
  }

  @Get('careplan')
  careplan(@CurrentPatient() user: JwtPatientPayload) {
    return this.monitoring.careplan(user.patient_id, user.tenant_id);
  }
}
