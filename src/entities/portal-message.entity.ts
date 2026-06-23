import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BasePortalEntity } from './base.entity';
import { MessageSenderType } from './enums';
import { PortalMessageThread } from './portal-message-thread.entity';
import { PortalPatient } from './portal-patient.entity';
import { PortalTenant } from './portal-tenant.entity';

@Entity('portal_messages')
export class PortalMessage extends BasePortalEntity {
  @Column({ name: 'thread_id', type: 'uuid' })
  threadId: string;

  @ManyToOne(() => PortalMessageThread, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'thread_id' })
  thread: PortalMessageThread;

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

  @Column({ name: 'sender_type', type: 'enum', enum: MessageSenderType })
  senderType: MessageSenderType;

  @Column({ type: 'text' })
  body: string;

  @Column({ name: 'attachments_json', type: 'jsonb', default: [] })
  attachmentsJson: unknown[];

  @Column({ name: 'read_at', type: 'timestamptz', nullable: true })
  readAt?: Date;
}
