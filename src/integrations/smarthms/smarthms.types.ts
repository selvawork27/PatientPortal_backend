export type HmsPatient = {
  hms_patient_id: string;
  name?: string;
  hms_tenant_id?: string;
  dob?: string;
  mobile: string;
  email?: string;
  gender?: string;
  blood_group?: string;
  raw?: Record<string, unknown>;
};

export type HmsPortalLoginResult = {
  token?: string;
  role?: string;
  user?: Record<string, unknown>;
};

export type HmsSlot = { slot_id: string; time: string; available: boolean };
export type HmsLabResult = Record<string, unknown>;
export type HmsInvoice = Record<string, unknown>;
export type HmsPrescription = Record<string, unknown>;
export type HmsDischargeSummary = Record<string, unknown>;
export type HmsCarePlan = Record<string, unknown>;
export type HmsNhimaStatus = Record<string, unknown>;

export type CreateHmsAppointmentDto = {
  patient_id: string;
  doctor_id: string;
  slot_id: string;
  notes?: string;
  tenant_id: string;
};
