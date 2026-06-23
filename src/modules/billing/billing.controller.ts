import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentPatient } from '../../common/decorators/current-patient.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPatientPayload } from '../../common/request-context';
import { DateRangeQueryDto, MoneyDto, WebhookDto } from '../shared-dto';
import { BillingService } from './billing.service';

@ApiTags('Billing')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('billing')
export class BillingController {
  constructor(private readonly billing: BillingService) {}

  @Get('invoices')
  invoices(@CurrentPatient() user: JwtPatientPayload, @Query() query: DateRangeQueryDto, @Query('status') status?: string) {
    return this.billing.invoices(user.patient_id, user.tenant_id, { ...query, status });
  }

  @Get('invoices/:id')
  invoice(@CurrentPatient() user: JwtPatientPayload, @Param('id') id: string) {
    return this.billing.invoice(user.patient_id, user.tenant_id, id);
  }

  @Get('invoices/:id/pdf')
  invoicePdf(@Param('id') id: string) {
    return this.billing.invoicePdf(id);
  }

  @Post('payments/initiate')
  initiate(@CurrentPatient() user: JwtPatientPayload, @Body() dto: MoneyDto) {
    return this.billing.initiate(user.patient_id, user.tenant_id, dto);
  }

  @Post('payments/webhook')
  webhook(@Body() dto: WebhookDto) {
    return this.billing.webhook(dto);
  }

  @Get('payments/:id/receipt')
  receipt(@Param('id') id: string) {
    return this.billing.receipt(id);
  }

  @Get('insurance/status')
  insurance(@CurrentPatient() user: JwtPatientPayload) {
    return this.billing.insurance(user.patient_id, user.tenant_id);
  }
}
