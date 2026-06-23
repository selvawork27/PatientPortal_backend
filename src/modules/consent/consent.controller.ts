import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { CurrentPatient } from '../../common/decorators/current-patient.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPatientPayload } from '../../common/request-context';
import { ConsentSignDto } from '../shared-dto';
import { ConsentService } from './consent.service';

@ApiTags('Consent')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('consent')
export class ConsentController {
  constructor(private readonly consent: ConsentService) {}

  @Get('forms/:type')
  form(@Param('type') type: string) {
    return this.consent.form(type);
  }

  @Post('sign')
  sign(@CurrentPatient() user: JwtPatientPayload, @Body() dto: ConsentSignDto, @Req() req: Request) {
    return this.consent.sign(user.patient_id, user.tenant_id, dto, req.ip);
  }

  @Get('history')
  history(@CurrentPatient() user: JwtPatientPayload) {
    return this.consent.history(user.patient_id, user.tenant_id);
  }

  @Delete(':type/withdraw')
  withdraw(@CurrentPatient() user: JwtPatientPayload, @Param('type') type: string) {
    return this.consent.withdraw(user.patient_id, user.tenant_id, type);
  }
}
