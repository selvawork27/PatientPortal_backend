import { Request } from 'express';

export type JwtPatientPayload = {
  patient_id: string;
  tenant_id: string;
  session_id: string;
  hms_patient_id?: string;
};

export type AuthenticatedRequest = Request & {
  user: JwtPatientPayload;
};
