import { HttpService } from '@nestjs/axios';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AxiosError, AxiosRequestConfig } from 'axios';
import { firstValueFrom } from 'rxjs';
import {
  CreateHmsAppointmentDto,
  HmsCarePlan,
  HmsDischargeSummary,
  HmsInvoice,
  HmsLabResult,
  HmsNhimaStatus,
  HmsPatient,
  HmsPortalLoginResult,
  HmsPrescription,
  HmsSlot,
} from './smarthms.types';

@Injectable()
export class SmartHMSService {
  private readonly logger = new Logger(SmartHMSService.name);
  private readonly baseUrl: string;
  private readonly apiKey?: string;

  constructor(private readonly http: HttpService, config: ConfigService) {
    this.baseUrl = (config.get<string>('HMS_BASE_URL') || process.env.HMS_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');
    this.apiKey = config.get<string>('HMS_API_KEY') || process.env.HMS_API_KEY;
  }

  findPatientByMobile(mobile: string, tenantId: string): Promise<HmsPatient> {
    return this.request('GET', '/api/patients', { params: { mobile, tenant: tenantId } });
  }

  async findPatientByPortalLogin(mobile: string, dob: string): Promise<HmsPatient> {
    const result = await this.request<HmsPortalLoginResult>('POST', '/api/patient-login', {
      data: { mobile_number: mobile, dob },
    });
    if (result.role && result.role !== 'Patient') {
      throw new HttpException('This portal is for registered patient accounts only.', HttpStatus.UNAUTHORIZED);
    }
    const user = result.user || {};
    const hmsPatientId = String(user.patient_unique_id || user.patient_id || user.owner_id || user.id || '').trim();
    if (!hmsPatientId) {
      throw new HttpException('You are not a registered patient.', HttpStatus.UNAUTHORIZED);
    }
    const firstName = String(user.first_name || '').trim();
    const lastName = String(user.last_name || '').trim();
    const hmsTenantId = String(
      user.tenant_id ||
        user.tenantId ||
        user.hospital_id ||
        user.hospitalId ||
        user.branch_id ||
        user.branchId ||
        user.facility_id ||
        user.facilityId ||
        '',
    ).trim();
    return {
      hms_patient_id: hmsPatientId,
      hms_tenant_id: hmsTenantId || undefined,
      name: String(user.full_name || [firstName, lastName].filter(Boolean).join(' ') || '').trim() || undefined,
      mobile: String(user.phone || user.mobile || mobile),
      email: user.email ? String(user.email) : undefined,
      gender: user.gender ? String(user.gender) : undefined,
      raw: { ...user, hms_token: result.token, hms_tenant_id: hmsTenantId || undefined },
    };
  }

  findPatientByMrn(mrn: string, tenantId: string): Promise<HmsPatient> {
    return this.request('GET', `/api/patients/${encodeURIComponent(mrn)}`, { params: { tenant: tenantId } });
  }

  getAvailableSlots(doctorId: string, date: string): Promise<HmsSlot[]> {
    return this.request('GET', '/api/appointments/slots', { params: { doctor_id: doctorId, date } });
  }

  async getPortalAppointmentSlots(
    hmsToken: string,
    doctorId: string,
    startDate: string,
    endDate: string,
  ): Promise<Array<{ date: string; label: string; slots: Array<{ start: string; end: string; time: string }> }>> {
    return this.request('GET', '/api/patient-appointment-slots', {
      params: { doctor_id: doctorId, start_date: startDate, end_date: endDate },
      authToken: hmsToken,
    } as AxiosRequestConfig & { authToken: string });
  }

  createAppointment(payload: CreateHmsAppointmentDto): Promise<{ hms_appointment_id: string }> {
    return this.request('POST', '/api/appointments', { data: payload });
  }

  async createPortalAppointment(
    hmsToken: string,
    payload: { doctor_id: string; start_time: string; end_time: string; complaint?: string; notes?: string },
  ): Promise<{ hms_appointment_id: string; raw: Record<string, unknown> }> {
    const result = await this.request<Record<string, unknown>>('POST', '/api/patient-appointment-book', {
      data: payload,
      authToken: hmsToken,
    } as AxiosRequestConfig & { authToken: string });
    return {
      hms_appointment_id: String(result.appointment_id || result.id || result.visit_id || Date.now()),
      raw: result,
    };
  }

  async cancelAppointment(hmsAppointmentId: string, reason: string): Promise<void> {
    await this.request('DELETE', `/api/appointments/${encodeURIComponent(hmsAppointmentId)}`, { data: { reason } });
  }

  async cancelPortalAppointment(hmsToken: string, hmsAppointmentId: string): Promise<void> {
    await this.request('POST', `/api/patient-appointment-cancel/${encodeURIComponent(hmsAppointmentId)}`, {
      authToken: hmsToken,
    } as AxiosRequestConfig & { authToken: string });
  }

  async rescheduleAppointment(hmsAppointmentId: string, newSlotId: string): Promise<void> {
    await this.request('PATCH', `/api/appointments/${encodeURIComponent(hmsAppointmentId)}/reschedule`, {
      data: { new_slot_id: newSlotId },
    });
  }

  getLabResults(hmsPatientId: string, params: { date_from?: string; date_to?: string; page: number; limit: number }): Promise<HmsLabResult[]> {
    return this.request('GET', `/api/patients/${encodeURIComponent(hmsPatientId)}/lab-results`, { params });
  }

  getPortalLabResults(hmsToken: string): Promise<HmsLabResult[]> {
    return this.request('GET', '/api/patient-lab-tests', { authToken: hmsToken } as AxiosRequestConfig & { authToken: string });
  }

  getLabResultById(hmsPatientId: string, resultId: string): Promise<HmsLabResult> {
    return this.request('GET', `/api/patients/${encodeURIComponent(hmsPatientId)}/lab-results/${encodeURIComponent(resultId)}`);
  }

  getInvoices(hmsPatientId: string, params: { status?: string; date_from?: string; date_to?: string; page: number }): Promise<HmsInvoice[]> {
    return this.request('GET', `/api/patients/${encodeURIComponent(hmsPatientId)}/invoices`, { params });
  }

  getPortalInvoices(hmsToken: string): Promise<HmsInvoice[]> {
    return this.request('GET', '/api/patient-billing', { authToken: hmsToken } as AxiosRequestConfig & { authToken: string });
  }

  getInvoiceById(hmsPatientId: string, invoiceId: string): Promise<HmsInvoice> {
    return this.request('GET', `/api/patients/${encodeURIComponent(hmsPatientId)}/invoices/${encodeURIComponent(invoiceId)}`);
  }

  async updateInvoicePaymentStatus(invoiceId: string, payload: { status: string; gateway_ref: string; amount: number }): Promise<void> {
    await this.request('PATCH', `/api/billing/invoices/${encodeURIComponent(invoiceId)}/payment-status`, { data: payload });
  }

  getPrescriptions(hmsPatientId: string, status?: string): Promise<HmsPrescription[]> {
    return this.request('GET', `/api/patients/${encodeURIComponent(hmsPatientId)}/prescriptions`, { params: { status } });
  }

  getPortalPrescriptions(hmsToken: string): Promise<HmsPrescription[]> {
    return this.request('GET', '/api/patient-prescription', { authToken: hmsToken } as AxiosRequestConfig & { authToken: string });
  }

  getPortalConsultations(hmsToken: string): Promise<Record<string, unknown>[]> {
    const path = process.env.HMS_CONSULTATIONS_PATH || 'patient-consultations';
    return this.request('GET', `/api/${path.replace(/^\/|\/$/g, '')}`, { authToken: hmsToken } as AxiosRequestConfig & { authToken: string });
  }

  getPortalAppointments(hmsToken: string): Promise<Record<string, unknown>[]> {
    return this.request('GET', '/api/patient-appointments', { authToken: hmsToken } as AxiosRequestConfig & { authToken: string });
  }

  getPortalAppointmentDoctors(hmsToken: string): Promise<Record<string, unknown>[]> {
    return this.request('GET', '/api/patient-appointment-doctors', { authToken: hmsToken } as AxiosRequestConfig & { authToken: string });
  }

  getPortalDocuments(hmsToken: string): Promise<Record<string, unknown>[]> {
    return this.request('GET', '/api/documents', { authToken: hmsToken } as AxiosRequestConfig & { authToken: string });
  }

  requestRepeatPrescription(hmsPatientId: string, prescriptionId: string): Promise<{ request_id: string }> {
    return this.request('POST', `/api/patients/${encodeURIComponent(hmsPatientId)}/prescriptions/${encodeURIComponent(prescriptionId)}/repeat-request`);
  }

  getDischargeSummaries(hmsPatientId: string): Promise<HmsDischargeSummary[]> {
    return this.request('GET', `/api/patients/${encodeURIComponent(hmsPatientId)}/discharge-summaries`);
  }

  getDischargeSummaryById(hmsPatientId: string, summaryId: string): Promise<HmsDischargeSummary> {
    return this.request('GET', `/api/patients/${encodeURIComponent(hmsPatientId)}/discharge-summaries/${encodeURIComponent(summaryId)}`);
  }

  getCarePlan(hmsPatientId: string): Promise<HmsCarePlan> {
    return this.request('GET', `/api/patients/${encodeURIComponent(hmsPatientId)}/care-plan`);
  }

  getQueuePosition(hmsAppointmentId: string): Promise<{ position: number; estimated_wait_minutes: number }> {
    return this.request('GET', `/api/appointments/${encodeURIComponent(hmsAppointmentId)}/queue`);
  }

  getNhimaStatus(hmsPatientId: string): Promise<HmsNhimaStatus> {
    return this.request('GET', `/api/patients/${encodeURIComponent(hmsPatientId)}/nhima-status`);
  }

  private async request<T>(method: string, path: string, config: AxiosRequestConfig & { authToken?: string } = {}): Promise<T> {
    try {
      const response = await firstValueFrom(
        this.http.request<T>({
          ...config,
          method,
          url: `${this.baseUrl}${path}`,
          headers: {
            ...(config.authToken || this.apiKey ? { Authorization: `Bearer ${config.authToken || this.apiKey}` } : {}),
            ...(config.headers || {}),
          },
        }),
      );
      const data = response.data as any;
      if (data && typeof data === 'object' && 'data' in data) return data.data as T;
      return response.data;
    } catch (error) {
      const err = error as AxiosError<any>;
      const status = err.response?.status || HttpStatus.BAD_GATEWAY;
      const detail = err.response?.data || err.message;
      this.logger.error(`SmartHMS ${method} ${path} failed`, JSON.stringify(detail));
      throw new HttpException({ message: 'SmartHMS upstream error', upstream: detail }, status);
    }
  }
}
