import { Column, Entity, Index } from 'typeorm';
import { BasePortalEntity } from './base.entity';

@Entity('portal_tenants')
export class PortalTenant extends BasePortalEntity {
  @Column()
  name: string;

  @Index({ unique: true })
  @Column()
  subdomain: string;

  @Index({ unique: true })
  @Column({ name: 'hms_tenant_id', nullable: true })
  hmsTenantId?: string;

  @Column({ name: 'logo_url', nullable: true })
  logoUrl?: string;

  @Column({ name: 'primary_color', nullable: true })
  primaryColor?: string;

  @Column({ name: 'enabled_features_json', type: 'jsonb', default: {} })
  enabledFeaturesJson: Record<string, unknown>;

  @Column({ name: 'payment_gateways_json', type: 'jsonb', default: {} })
  paymentGatewaysJson: Record<string, unknown>;

  @Column({ name: 'sms_provider', nullable: true })
  smsProvider?: string;

  @Column({ name: 'language_default', default: 'en' })
  languageDefault: string;
}
