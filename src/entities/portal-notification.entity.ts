import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BasePortalEntity } from './base.entity';
import { NotificationChannel, NotificationStatus } from './enums';
import { PortalPatient } from './portal-patient.entity';
import { PortalTenant } from './portal-tenant.entity';

@Entity('portal_notifications')
export class PortalNotification extends BasePortalEntity {
  @Column({ name: 'patient_id', type: 'uuid', nullable: true })
  patientId?: string;

  @ManyToOne(() => PortalPatient, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'patient_id' })
  patient?: PortalPatient;

  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => PortalTenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: PortalTenant;

  @Column({ name: 'event_type' })
  eventType: string;

  @Column({ type: 'enum', enum: NotificationChannel })
  channel: NotificationChannel;

  @Column({ type: 'enum', enum: NotificationStatus, default: NotificationStatus.SENT })
  status: NotificationStatus;

  @Column({ name: 'gateway_message_id', nullable: true })
  gatewayMessageId?: string;

  @Column({ name: 'sent_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  sentAt: Date;
}
