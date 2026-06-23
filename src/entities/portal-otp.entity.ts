import { Column, Entity } from 'typeorm';
import { BasePortalEntity } from './base.entity';

@Entity('portal_otps')
export class PortalOtp extends BasePortalEntity {
  @Column()
  mobile: string;

  @Column({ name: 'otp_hash' })
  otpHash: string;

  @Column({ type: 'smallint', default: 0 })
  attempts: number;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  @Column({ name: 'used_at', type: 'timestamptz', nullable: true })
  usedAt?: Date;
}
