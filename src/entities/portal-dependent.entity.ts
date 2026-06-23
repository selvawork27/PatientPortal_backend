import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BasePortalEntity } from './base.entity';
import { PortalPatient } from './portal-patient.entity';
import { PortalTenant } from './portal-tenant.entity';

@Entity('portal_dependents')
@Index(['primaryPatientId', 'dependentPatientId'], { unique: true })
export class PortalDependent extends BasePortalEntity {
  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => PortalTenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: PortalTenant;

  @Column({ name: 'primary_patient_id', type: 'uuid' })
  primaryPatientId: string;

  @ManyToOne(() => PortalPatient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'primary_patient_id' })
  primaryPatient: PortalPatient;

  @Column({ name: 'dependent_patient_id', type: 'uuid' })
  dependentPatientId: string;

  @ManyToOne(() => PortalPatient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'dependent_patient_id' })
  dependentPatient: PortalPatient;

  @Column()
  relationship: string;

  @Column({ name: 'permissions_json', type: 'jsonb', default: {} })
  permissionsJson: Record<string, unknown>;

  @Column({ name: 'linked_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  linkedAt: Date;
}
