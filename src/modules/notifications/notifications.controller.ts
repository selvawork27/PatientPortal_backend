import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentPatient } from '../../common/decorators/current-patient.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPatientPayload } from '../../common/request-context';
import { UpdatePrefsDto } from '../shared-dto';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get('preferences')
  get(@CurrentPatient() user: JwtPatientPayload) {
    return this.notifications.getPreferences(user.patient_id, user.tenant_id);
  }

  @Patch('preferences')
  update(@CurrentPatient() user: JwtPatientPayload, @Body() dto: UpdatePrefsDto) {
    return this.notifications.updatePreferences(user.patient_id, user.tenant_id, dto.prefs);
  }
}
