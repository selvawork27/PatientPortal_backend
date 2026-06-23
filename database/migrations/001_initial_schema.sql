CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN CREATE TYPE appointment_status AS ENUM ('confirmed', 'checked_in', 'completed', 'cancelled'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE notification_channel AS ENUM ('sms', 'push', 'whatsapp', 'email'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE notification_status AS ENUM ('sent', 'failed', 'delivered'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE message_thread_status AS ENUM ('open', 'closed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE message_sender_type AS ENUM ('patient', 'staff'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE document_type AS ENUM ('uploaded', 'clinical'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE payment_status AS ENUM ('initiated', 'pending', 'completed', 'failed', 'refunded'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE audit_action AS ENUM ('login', 'record_view', 'download', 'payment', 'consent'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS portal_tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar NOT NULL,
  subdomain varchar NOT NULL UNIQUE,
  hms_tenant_id varchar UNIQUE,
  logo_url varchar,
  primary_color varchar,
  enabled_features_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  payment_gateways_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  sms_provider varchar,
  language_default varchar NOT NULL DEFAULT 'en',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS portal_patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  hms_patient_id varchar(100) NOT NULL,
  mobile varchar NOT NULL,
  email varchar,
  abha_id varchar,
  password_hash varchar,
  is_verified boolean NOT NULL DEFAULT false,
  language_pref varchar NOT NULL DEFAULT 'en',
  hms_profile_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (tenant_id, mobile),
  UNIQUE (tenant_id, hms_patient_id)
);
CREATE INDEX IF NOT EXISTS idx_portal_patients_tenant_abha ON portal_patients(tenant_id, abha_id);

CREATE TABLE IF NOT EXISTS portal_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  refresh_token_hash varchar NOT NULL,
  device_fingerprint varchar,
  ip_address varchar,
  user_agent varchar,
  last_active_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_portal_sessions_patient_revoked ON portal_sessions(patient_id, revoked_at);
CREATE INDEX IF NOT EXISTS idx_portal_sessions_refresh_hash ON portal_sessions(refresh_token_hash);

CREATE TABLE IF NOT EXISTS portal_otps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mobile varchar NOT NULL,
  otp_hash varchar NOT NULL,
  attempts smallint NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS portal_dependents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  primary_patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  dependent_patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  relationship varchar NOT NULL,
  permissions_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  linked_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (primary_patient_id, dependent_patient_id)
);

CREATE TABLE IF NOT EXISTS portal_appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  hms_appointment_id varchar(100) NOT NULL,
  doctor_id varchar NOT NULL,
  slot_id varchar NOT NULL,
  status appointment_status NOT NULL DEFAULT 'confirmed',
  reminder_sent_at_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  cancellation_reason varchar,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, hms_appointment_id)
);
CREATE INDEX IF NOT EXISTS idx_portal_appointments_patient_status ON portal_appointments(patient_id, tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_portal_appointments_slot ON portal_appointments(slot_id);

CREATE TABLE IF NOT EXISTS portal_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES portal_patients(id) ON DELETE SET NULL,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  event_type varchar NOT NULL,
  channel notification_channel NOT NULL,
  status notification_status NOT NULL DEFAULT 'sent',
  gateway_message_id varchar,
  sent_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS portal_notification_prefs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  prefs_json jsonb NOT NULL DEFAULT '{"sms":true,"push":true,"whatsapp":false,"categories":{}}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (patient_id, tenant_id)
);

CREATE TABLE IF NOT EXISTS portal_message_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  subject varchar NOT NULL,
  status message_thread_status NOT NULL DEFAULT 'open',
  last_message_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS portal_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES portal_message_threads(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  sender_type message_sender_type NOT NULL,
  body text NOT NULL,
  attachments_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS portal_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  consent_type varchar NOT NULL,
  version varchar NOT NULL,
  signed_at timestamptz NOT NULL DEFAULT now(),
  ip_address varchar,
  otp_used_hash varchar,
  withdrawn_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS portal_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  document_type document_type NOT NULL,
  file_name varchar NOT NULL,
  s3_key varchar NOT NULL,
  file_size bigint NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS portal_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  invoice_id varchar(100) NOT NULL,
  amount numeric(12,2) NOT NULL,
  currency varchar NOT NULL,
  gateway varchar NOT NULL,
  gateway_ref varchar,
  status payment_status NOT NULL DEFAULT 'initiated',
  initiated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS portal_vitals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  vital_type varchar NOT NULL,
  value numeric(10,2) NOT NULL,
  unit varchar NOT NULL,
  measurement_method varchar,
  notes text,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_portal_vitals_patient_type_recorded ON portal_vitals(patient_id, vital_type, recorded_at);

CREATE TABLE IF NOT EXISTS portal_med_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES portal_patients(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  medication_name varchar NOT NULL,
  dose varchar NOT NULL,
  frequency varchar NOT NULL,
  times_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  start_date date NOT NULL,
  end_date date,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS portal_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES portal_patients(id) ON DELETE SET NULL,
  tenant_id uuid NOT NULL REFERENCES portal_tenants(id) ON DELETE CASCADE,
  action audit_action NOT NULL,
  entity_type varchar,
  entity_id varchar,
  ip_address varchar,
  timestamp timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_portal_audit_patient_tenant_time ON portal_audit_log(patient_id, tenant_id, timestamp);
