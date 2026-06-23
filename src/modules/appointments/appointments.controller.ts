import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentPatient } from '../../common/decorators/current-patient.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPatientPayload } from '../../common/request-context';
import { AppointmentSlotQueryDto, CancelDto, CreateAppointmentDto, PaginationQueryDto, RescheduleDto } from '../shared-dto';
import { AppointmentsService } from './appointments.service';

@ApiTags('Appointments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}

  @Get('slots')
  slots(@CurrentPatient() user: JwtPatientPayload, @Query() query: AppointmentSlotQueryDto) {
    return this.appointments.getSlots(user.patient_id, user.tenant_id, query.doctor_id, query.date);
  }

  @Get('doctors')
  doctors(@CurrentPatient() user: JwtPatientPayload) {
    return this.appointments.getDoctors(user.patient_id, user.tenant_id);
  }

  @Post()
  create(@CurrentPatient() user: JwtPatientPayload, @Body() dto: CreateAppointmentDto) {
    return this.appointments.create(user.patient_id, user.tenant_id, dto);
  }

  @Get()
  findAll(@CurrentPatient() user: JwtPatientPayload, @Query() query: PaginationQueryDto) {
    return this.appointments.findAll(user.patient_id, user.tenant_id, query.page, query.limit);
  }

  @Get(':id')
  findOne(@CurrentPatient() user: JwtPatientPayload, @Param('id') id: string) {
    return this.appointments.findOne(id, user.patient_id, user.tenant_id);
  }

  @Patch(':id/reschedule')
  reschedule(@CurrentPatient() user: JwtPatientPayload, @Param('id') id: string, @Body() dto: RescheduleDto) {
    return this.appointments.reschedule(id, user.patient_id, user.tenant_id, dto);
  }

  @Delete(':id')
  cancel(@CurrentPatient() user: JwtPatientPayload, @Param('id') id: string, @Body() dto: CancelDto) {
    return this.appointments.cancel(id, user.patient_id, user.tenant_id, dto);
  }

  @Get(':id/queue')
  queue(@CurrentPatient() user: JwtPatientPayload, @Param('id') id: string) {
    return this.appointments.queue(id, user.patient_id, user.tenant_id);
  }
}
