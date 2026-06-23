import { Column, DeleteDateColumn, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BasePortalEntity } from './base.entity';
import { PortalTenant } from './portal-tenant.entity';

@Entity('portal_patients')
@Index(['tenantId', 'mobile'], { unique: true })
@Index(['tenantId', 'hmsPatientId'], { unique: true })
@Index(['tenantId', 'abhaId'])
export class PortalPatient extends BasePortalEntity {
  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @ManyToOne(() => PortalTenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: PortalTenant;

  @Column({ name: 'hms_patient_id', length: 100 })
  hmsPatientId: string;

  @Column()
  mobile: string;

  @Column({ nullable: true })
  email?: string;

  @Column({ name: 'abha_id', nullable: true })
  abhaId?: string;

  @Column({ name: 'password_hash', nullable: true })
  passwordHash?: string;

  @Column({ name: 'is_verified', default: false })
  isVerified: boolean;

  @Column({ name: 'language_pref', default: 'en' })
  languagePref: string;

  @Column({ name: 'hms_profile_json', type: 'jsonb', nullable: true })
  hmsProfileJson?: Record<string, unknown>;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt?: Date;
}
