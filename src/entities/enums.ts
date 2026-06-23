export enum AppointmentStatus {
  CONFIRMED = 'confirmed',
  CHECKED_IN = 'checked_in',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum NotificationChannel {
  SMS = 'sms',
  PUSH = 'push',
  WHATSAPP = 'whatsapp',
  EMAIL = 'email',
}

export enum NotificationStatus {
  SENT = 'sent',
  FAILED = 'failed',
  DELIVERED = 'delivered',
}

export enum MessageThreadStatus {
  OPEN = 'open',
  CLOSED = 'closed',
}

export enum MessageSenderType {
  PATIENT = 'patient',
  STAFF = 'staff',
}

export enum DocumentType {
  UPLOADED = 'uploaded',
  CLINICAL = 'clinical',
}

export enum PaymentStatus {
  INITIATED = 'initiated',
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export enum AuditAction {
  LOGIN = 'login',
  RECORD_VIEW = 'record_view',
  DOWNLOAD = 'download',
  PAYMENT = 'payment',
  CONSENT = 'consent',
}
