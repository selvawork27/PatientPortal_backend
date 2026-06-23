import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BasePortalEntity } from './base.entity';
import { PortalPatient } from './portal-patient.entity';
import { PortalTenant } from './portal-tenant.entity';

@Entity('portal_sessions')
@Index(['patientId', 'revokedAt'])
@Index(['refreshTokenHash'])
export class PortalSession extends BasePortalEntity {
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

  @Column({ name: 'refresh_token_hash' })
  refreshTokenHash: string;

  @Column({ name: 'device_fingerprint', nullable: true })
  deviceFingerprint?: string;

  @Column({ name: 'ip_address', nullable: true })
  ipAddress?: string;

  @Column({ name: 'user_agent', nullable: true })
  userAgent?: string;

  @Column({ name: 'last_active_at', type: 'timestamptz', nullable: true })
  lastActiveAt?: Date;

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt?: Date;
}
