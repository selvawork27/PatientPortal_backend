import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BasePortalEntity } from './base.entity';
import { PortalPatient } from './portal-patient.entity';
import { PortalTenant } from './portal-tenant.entity';

@Entity('portal_vitals')
@Index(['patientId', 'vitalType', 'recordedAt'])
export class PortalVital extends BasePortalEntity {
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

  @Column({ name: 'vital_type' })
  vitalType: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  value: string;

  @Column()
  unit: string;

  @Column({ name: 'measurement_method', nullable: true })
  measurementMethod?: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ name: 'recorded_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  recordedAt: Date;
}
