import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { PortalConsent } from '../../entities';
import { ConsentSignDto } from '../shared-dto';

@Injectable()
export class ConsentService {
  constructor(@InjectRepository(PortalConsent) private readonly consents: Repository<PortalConsent>) {}

  form(type: string) {
    return {
      consent_type: type,
      version: '1.0',
      content: `Placeholder ${type} consent form content. Replace with tenant-managed consent text.`,
      required_fields: ['typed_name'],
    };
  }

  async sign(patientId: string, tenantId: string, dto: ConsentSignDto, ip?: string) {
    return this.consents.save(
      this.consents.create({
        patientId,
        tenantId,
        consentType: dto.consent_type,
        version: dto.version,
        ipAddress: ip,
        otpUsedHash: dto.otp ? await bcrypt.hash(dto.otp, 10) : undefined,
      }),
    );
  }

  history(patientId: string, tenantId: string) {
    return this.consents.find({ where: { patientId, tenantId }, order: { signedAt: 'DESC' } });
  }

  async withdraw(patientId: string, tenantId: string, type: string) {
    const consent = await this.consents.findOne({ where: { patientId, tenantId, consentType: type }, order: { signedAt: 'DESC' } });
    if (!consent) throw new NotFoundException('Consent not found');
    consent.withdrawnAt = new Date();
    return this.consents.save(consent);
  }
}
