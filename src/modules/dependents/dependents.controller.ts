import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentPatient } from '../../common/decorators/current-patient.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPatientPayload } from '../../common/request-context';
import { LinkDependentDto, PermissionsDto, SwitchDependentDto } from '../shared-dto';
import { DependentsService } from './dependents.service';

@ApiTags('Dependents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dependents')
export class DependentsController {
  constructor(private readonly dependents: DependentsService) {}

  @Get()
  list(@CurrentPatient() user: JwtPatientPayload) {
    return this.dependents.list(user.patient_id, user.tenant_id);
  }

  @Post('link')
  link(@CurrentPatient() user: JwtPatientPayload, @Body() dto: LinkDependentDto) {
    return this.dependents.link(user.patient_id, user.tenant_id, dto);
  }

  @Delete(':id')
  remove(@CurrentPatient() user: JwtPatientPayload, @Param('id') id: string) {
    return this.dependents.remove(user.patient_id, user.tenant_id, id);
  }

  @Patch(':id/permissions')
  permissions(@CurrentPatient() user: JwtPatientPayload, @Param('id') id: string, @Body() dto: PermissionsDto) {
    return this.dependents.permissions(user.patient_id, user.tenant_id, id, dto);
  }

  @Post('switch')
  switch(@CurrentPatient() user: JwtPatientPayload, @Body() dto: SwitchDependentDto) {
    return this.dependents.switch(user, dto);
  }
}
