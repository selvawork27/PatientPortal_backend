import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BasePortalEntity } from './base.entity';
import { AppointmentStatus } from './enums';
import { PortalPatient } from './portal-patient.entity';
import { PortalTenant } from './portal-tenant.entity';

@Entity('portal_appointments')
@Index(['tenantId', 'hmsAppointmentId'], { unique: true })
@Index(['patientId', 'tenantId', 'status'])
@Index(['slotId'])
export class PortalAppointment extends BasePortalEntity {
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

  @Column({ name: 'hms_appointment_id', length: 100 })
  hmsAppointmentId: string;

  @Column({ name: 'doctor_id' })
  doctorId: string;

  @Column({ name: 'slot_id' })
  slotId: string;

  @Column({ type: 'enum', enum: AppointmentStatus, default: AppointmentStatus.CONFIRMED })
  status: AppointmentStatus;

  @Column({ name: 'reminder_sent_at_json', type: 'jsonb', default: {} })
  reminderSentAtJson: Record<string, unknown>;

  @Column({ name: 'cancellation_reason', nullable: true })
  cancellationReason?: string;
}
