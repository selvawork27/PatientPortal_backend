import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BasePortalEntity } from './base.entity';
import { PortalPatient } from './portal-patient.entity';
import { PortalTenant } from './portal-tenant.entity';

@Entity('portal_notification_prefs')
@Index(['patientId', 'tenantId'], { unique: true })
export class PortalNotificationPref extends BasePortalEntity {
  @Column({ name: 'patient_id', type: 'uuid' })
  patientId: string;

  @ManyToOne(() => PortalPatient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: PortalPatient;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => PortalTenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: PortalTenant;

  @Column({ name: 'prefs_json', type: 'jsonb', default: { sms: true, push: true, whatsapp: false, categories: {} } })
  prefsJson: Record<string, unknown>;
}
