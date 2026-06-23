import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PortalAppointment, PortalPatient } from '../../entities';
import { SimpliRadService } from '../../integrations/simplirad/simplirad.service';
import { SmartHMSService } from '../../integrations/smarthms/smarthms.service';

@Injectable()
export class RecordsService {
  constructor(
    @InjectRepository(PortalPatient) private readonly patients: Repository<PortalPatient>,
    @InjectRepository(PortalAppointment) private readonly appointments: Repository<PortalAppointment>,
    private readonly hms: SmartHMSService,
    private readonly simplirad: SimpliRadService,
  ) {}

  private async patient(patientId: string, tenantId: string) {
    return this.patients.findOneByOrFail({ id: patientId, tenantId });
  }

  private hmsToken(patient: PortalPatient) {
    return typeof patient.hmsProfileJson?.hms_token === 'string' ? patient.hmsProfileJson.hms_token : undefined;
  }

  async labs(patientId: string, tenantId: string, params: any) {
    const patient = await this.patient(patientId, tenantId);
    const token = this.hmsToken(patient);
    return token ? this.hms.getPortalLabResults(token) : this.hms.getLabResults(patient.hmsPatientId, params);
  }

  async lab(patientId: string, tenantId: string, id: string) {
    const patient = await this.patient(patientId, tenantId);
    const token = this.hmsToken(patient);
    const labs = token ? await this.hms.getPortalLabResults(token) : undefined;
    return labs?.find((item: any) => String(item.id) === id) || this.hms.getLabResultById(patient.hmsPatientId, id);
  }

  labPdf(id: string) {
    return { url: 'pdf generation pending', result_id: id };
  }

  async radiology(patientId: string, tenantId: string, params: any) {
    const patient = await this.patient(patientId, tenantId);
    return this.simplirad.getRadiologyReports(patient.hmsPatientId, params);
  }

  radiologyById(id: string) {
    return this.simplirad.getRadiologyReportById(id);
  }

  async discharge(patientId: string, tenantId: string) {
    const patient = await this.patient(patientId, tenantId);
    return this.hms.getDischargeSummaries(patient.hmsPatientId).catch(() => []);
  }

  dischargePdf(id: string) {
    return { url: 'pdf generation pending', summary_id: id };
  }

  async prescriptions(patientId: string, tenantId: string, status?: string) {
    const patient = await this.patient(patientId, tenantId);
    const token = this.hmsToken(patient);
    return token ? this.hms.getPortalPrescriptions(token) : this.hms.getPrescriptions(patient.hmsPatientId, status);
  }

  async consultations(patientId: string, tenantId: string) {
    const patient = await this.patient(patientId, tenantId);
    const token = this.hmsToken(patient);
    return token ? this.hms.getPortalConsultations(token).catch(() => []) : [];
  }

  async repeat(patientId: string, tenantId: string, id: string) {
    const patient = await this.patient(patientId, tenantId);
    return this.hms.requestRepeatPrescription(patient.hmsPatientId, id);
  }

  async summary(patientId: string, tenantId: string) {
    const patient = await this.patient(patientId, tenantId);
    const token = this.hmsToken(patient);
    const [active_meds, upcoming_appointments] = await Promise.all([
      (token ? this.hms.getPortalPrescriptions(token) : this.hms.getPrescriptions(patient.hmsPatientId, 'active')).catch(() => []),
      (token ? this.hms.getPortalAppointments(token) : this.appointments.find({ where: { patientId, tenantId }, take: 5, order: { createdAt: 'DESC' } })).catch(() => []),
    ]);
    return { allergies: [], conditions: [], active_meds, upcoming_appointments };
  }
}
