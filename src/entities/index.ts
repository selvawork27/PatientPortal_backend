export * from './base.entity';
export * from './enums';
export * from './portal-appointment.entity';
export * from './portal-audit-log.entity';
export * from './portal-consent.entity';
export * from './portal-dependent.entity';
export * from './portal-document.entity';
export * from './portal-med-reminder.entity';
export * from './portal-message.entity';
export * from './portal-message-thread.entity';
export * from './portal-notification-pref.entity';
export * from './portal-notification.entity';
export * from './portal-otp.entity';
export * from './portal-patient.entity';
export * from './portal-payment.entity';
export * from './portal-session.entity';
export * from './portal-tenant.entity';
export * from './portal-vital.entity';

import { PortalAppointment } from './portal-appointment.entity';
import { PortalAuditLog } from './portal-audit-log.entity';
import { PortalConsent } from './portal-consent.entity';
import { PortalDependent } from './portal-dependent.entity';
import { PortalDocument } from './portal-document.entity';
import { PortalMedReminder } from './portal-med-reminder.entity';
import { PortalMessage } from './portal-message.entity';
import { PortalMessageThread } from './portal-message-thread.entity';
import { PortalNotificationPref } from './portal-notification-pref.entity';
import { PortalNotification } from './portal-notification.entity';
import { PortalOtp } from './portal-otp.entity';
import { PortalPatient } from './portal-patient.entity';
import { PortalPayment } from './portal-payment.entity';
import { PortalSession } from './portal-session.entity';
import { PortalTenant } from './portal-tenant.entity';
import { PortalVital } from './portal-vital.entity';

export const portalEntities = [
  PortalAppointment,
  PortalAuditLog,
  PortalConsent,
  PortalDependent,
  PortalDocument,
  PortalMedReminder,
  PortalMessage,
  PortalMessageThread,
  PortalNotificationPref,
  PortalNotification,
  PortalOtp,
  PortalPatient,
  PortalPayment,
  PortalSession,
  PortalTenant,
  PortalVital,
];
