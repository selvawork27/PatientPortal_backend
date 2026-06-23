import { HttpService } from '@nestjs/axios';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AxiosError, AxiosRequestConfig } from 'axios';
import { firstValueFrom } from 'rxjs';
import { SimpliRadReport, SimpliRadTeleRequest } from './simplirad.types';

@Injectable()
export class SimpliRadService {
  private readonly logger = new Logger(SimpliRadService.name);
  private readonly baseUrl: string;
  private readonly apiKey?: string;

  constructor(private readonly http: HttpService, config: ConfigService) {
    this.baseUrl = (config.get<string>('SIMPLIRAD_BASE_URL') || process.env.SIMPLIRAD_BASE_URL || 'http://localhost:8001').replace(/\/$/, '');
    this.apiKey = config.get<string>('SIMPLIRAD_API_KEY') || process.env.SIMPLIRAD_API_KEY;
  }

  getRadiologyReports(hmsPatientId: string, params: { date_from?: string; date_to?: string }): Promise<SimpliRadReport[]> {
    return this.request('GET', '/api/reports', { params: { patient_id: hmsPatientId, ...params } });
  }

  getRadiologyReportById(reportId: string): Promise<SimpliRadReport> {
    return this.request('GET', `/api/reports/${encodeURIComponent(reportId)}`);
  }

  submitTeleRadiologyRequest(payload: { patient_id: string; study_id: string; priority: string; notes: string }): Promise<{ request_id: string }> {
    return this.request('POST', '/api/tele-radiology/requests', { data: payload });
  }

  getTeleRadiologyRequests(hmsPatientId: string): Promise<SimpliRadTeleRequest[]> {
    return this.request('GET', '/api/tele-radiology/requests', { params: { patient_id: hmsPatientId } });
  }

  private async request<T>(method: string, path: string, config: AxiosRequestConfig = {}): Promise<T> {
    try {
      const response = await firstValueFrom(
        this.http.request<T>({
          ...config,
          method,
          url: `${this.baseUrl}${path}`,
          headers: {
            ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}),
            ...(config.headers || {}),
          },
        }),
      );
      return response.data;
    } catch (error) {
      const err = error as AxiosError<any>;
      const status = err.response?.status || HttpStatus.BAD_GATEWAY;
      const detail = err.response?.data || err.message;
      this.logger.error(`SimpliRad ${method} ${path} failed`, JSON.stringify(detail));
      throw new HttpException({ message: 'SimpliRad upstream error', upstream: detail }, status);
    }
  }
}
