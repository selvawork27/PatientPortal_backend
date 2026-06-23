import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentStatus, PortalPatient, PortalPayment } from '../../entities';
import { SmartHMSService } from '../../integrations/smarthms/smarthms.service';
import { MoneyDto, WebhookDto } from '../shared-dto';

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(PortalPatient) private readonly patients: Repository<PortalPatient>,
    @InjectRepository(PortalPayment) private readonly payments: Repository<PortalPayment>,
    private readonly hms: SmartHMSService,
  ) {}

  private async patient(patientId: string, tenantId: string) {
    return this.patients.findOneByOrFail({ id: patientId, tenantId });
  }

  private hmsToken(patient: PortalPatient) {
    return typeof patient.hmsProfileJson?.hms_token === 'string' ? patient.hmsProfileJson.hms_token : undefined;
  }

  async invoices(patientId: string, tenantId: string, params: any) {
    const patient = await this.patient(patientId, tenantId);
    const token = this.hmsToken(patient);
    return token ? this.hms.getPortalInvoices(token) : this.hms.getInvoices(patient.hmsPatientId, params);
  }

  async invoice(patientId: string, tenantId: string, id: string) {
    const patient = await this.patient(patientId, tenantId);
    const token = this.hmsToken(patient);
    const invoices = token ? await this.hms.getPortalInvoices(token) : undefined;
    return invoices?.find((item: any) => String(item.id) === id || String(item.invoice_id) === id) || this.hms.getInvoiceById(patient.hmsPatientId, id);
  }

  invoicePdf(id: string) {
    return { url: 'pdf generation pending', invoice_id: id };
  }

  async initiate(patientId: string, tenantId: string, dto: MoneyDto) {
    const payment = await this.payments.save(
      this.payments.create({
        patientId,
        tenantId,
        invoiceId: dto.invoice_id,
        amount: dto.amount.toFixed(2),
        currency: dto.currency,
        gateway: dto.gateway,
      }),
    );
    return { payment_session_id: payment.id, redirect_url: `stub://payments/${payment.id}` };
  }

  async webhook(dto: WebhookDto) {
    const payment = await this.payments.findOne({ where: { id: dto.payment_id } });
    if (!payment) throw new NotFoundException('Payment not found');
    payment.status = dto.status as PaymentStatus;
    payment.gatewayRef = dto.gateway_ref;
    if (payment.status === PaymentStatus.COMPLETED) payment.completedAt = new Date();
    const saved = await this.payments.save(payment);
    await this.hms.updateInvoicePaymentStatus(payment.invoiceId, {
      status: payment.status,
      gateway_ref: payment.gatewayRef || payment.id,
      amount: Number(payment.amount),
    });
    return saved;
  }

  receipt(id: string) {
    return { url: 'receipt generation pending', payment_id: id };
  }

  async insurance(patientId: string, tenantId: string) {
    const patient = await this.patient(patientId, tenantId);
    return this.hms.getNhimaStatus(patient.hmsPatientId).catch(() => ({}));
  }
}
