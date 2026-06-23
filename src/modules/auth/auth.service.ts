import {
  BadRequestException,
  Inject,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import type { app } from 'firebase-admin';
import { IsNull, Repository } from 'typeorm';
import { FIREBASE_ADMIN } from '../../common/firebase-admin.provider';
import { JwtPatientPayload } from '../../common/request-context';
import { RedisService } from '../../common/redis.service';
import { PortalOtp, PortalPatient, PortalSession, PortalTenant } from '../../entities';
import { SmartHMSService } from '../../integrations/smarthms/smarthms.service';
import { HmsPatient } from '../../integrations/smarthms/smarthms.types';
import { NotificationsService } from '../notifications/notifications.service';
import { LoginDto, RequestOtpDto, VerifyOtpDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(PortalPatient) private readonly patients: Repository<PortalPatient>,
    @InjectRepository(PortalOtp) private readonly otps: Repository<PortalOtp>,
    @InjectRepository(PortalSession) private readonly sessions: Repository<PortalSession>,
    @InjectRepository(PortalTenant) private readonly tenants: Repository<PortalTenant>,
    private readonly redis: RedisService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly hms: SmartHMSService,
    private readonly notifications: NotificationsService,
    @Inject(FIREBASE_ADMIN) private readonly firebaseApp: app.App | null,
  ) {}

  async requestOtp(dto: RequestOtpDto) {
    if (!dto.dob) throw new BadRequestException('Date of birth is required');
    if ((await this.redis.getAttempts(dto.mobile)) >= 3) {
      throw new HttpException('OTP attempts exceeded. Try again later.', HttpStatus.TOO_MANY_REQUESTS);
    }
    const hmsPatient = await this.findHmsPatientOrReject(dto.mobile, dto.dob);
    const tenant = await this.resolvePortalTenant(hmsPatient, dto.tenant_id);
    const pendingPatient = this.withPortalTenant(hmsPatient, tenant.id);
    await this.redis.setOtpPatient(dto.mobile, pendingPatient, 300);
    await this.otps.insert({
      mobile: dto.mobile,
      otpHash: 'firebase',
      attempts: 0,
      expiresAt: new Date(Date.now() + 300000),
    });
    return { message: 'Patient verified. Continue with Firebase phone OTP.' };
  }

  async verifyOtp(dto: VerifyOtpDto, meta: { ip?: string; userAgent?: string }) {
    await this.verifyFirebasePhoneToken(dto.firebase_id_token, dto.mobile);
    const hmsPatient = (await this.redis.getOtpPatient<HmsPatient>(dto.mobile)) || (await this.findHmsPatientOrReject(dto.mobile, dto.dob));
    await this.redis.deleteOtp(dto.mobile).catch(() => undefined);
    await this.otps.update({ mobile: dto.mobile, usedAt: IsNull() }, { usedAt: new Date() }).catch(() => undefined);
    const tenant = await this.resolvePortalTenant(hmsPatient, dto.tenant_id);
    let patient = await this.patients.findOne({
      where: [
        { tenantId: tenant.id, hmsPatientId: hmsPatient.hms_patient_id },
        { tenantId: tenant.id, mobile: hmsPatient.mobile || dto.mobile },
        { tenantId: tenant.id, mobile: dto.mobile },
      ],
    });
    const patientData = {
      tenantId: tenant.id,
      hmsPatientId: hmsPatient.hms_patient_id,
      mobile: hmsPatient.mobile || dto.mobile,
      email: hmsPatient.email,
      isVerified: true,
      hmsProfileJson: hmsPatient.raw || {},
    };
    patient = patient ? this.patients.merge(patient, patientData) : this.patients.create(patientData);
    patient = await this.patients.save(patient);
    return this.issueSession(patient, meta);
  }

  async login(dto: LoginDto, meta: { ip?: string; userAgent?: string }) {
    const patient = await this.patients.findOne({ where: { tenantId: dto.tenant_id, email: dto.email } });
    if (!patient || !patient.passwordHash) throw new UnauthorizedException('Invalid credentials');
    if (await this.redis.isLoginLocked(patient.id)) throw new HttpException('Account temporarily locked', HttpStatus.TOO_MANY_REQUESTS);
    if (!(await bcrypt.compare(dto.password, patient.passwordHash))) {
      const attempts = await this.redis.incrementLoginFailures(patient.id);
      if (attempts >= 5) throw new HttpException('Account temporarily locked', HttpStatus.TOO_MANY_REQUESTS);
      throw new UnauthorizedException('Invalid credentials');
    }
    await this.redis.clearLoginFailures(patient.id);
    return this.issueSession(patient, meta);
  }

  async refreshToken(refreshToken: string, meta: { ip?: string; userAgent?: string }) {
    const tokenHash = await this.hashToken(refreshToken);
    const session = await this.sessions.findOne({ where: { refreshTokenHash: tokenHash, revokedAt: IsNull() } });
    if (!session || session.revokedAt) throw new UnauthorizedException('Invalid refresh token');
    const patient = await this.patients.findOne({ where: { id: session.patientId, tenantId: session.tenantId } });
    if (!patient) throw new UnauthorizedException('Invalid refresh token');
    await this.revokeSession(session.id, session.patientId);
    return this.issueSession(patient, meta);
  }

  async logout(sessionId: string) {
    await this.sessions.update({ id: sessionId }, { revokedAt: new Date() });
    await this.redis.deleteRefreshToken(sessionId);
    return { message: 'Logged out' };
  }

  getSessions(patientId: string) {
    return this.sessions.find({ where: { patientId, revokedAt: IsNull() }, order: { lastActiveAt: 'DESC' } });
  }

  async revokeSession(sessionId: string, patientId: string) {
    const result = await this.sessions.update({ id: sessionId, patientId }, { revokedAt: new Date() });
    if (!result.affected) throw new NotFoundException('Session not found');
    await this.redis.deleteRefreshToken(sessionId);
    return { message: 'Session revoked' };
  }

  async linkAbha(patientId: string, abhaId: string) {
    await this.patients.update({ id: patientId }, { abhaId });
    return { message: 'ABDM flow initiated' };
  }

  private async issueSession(patient: PortalPatient, meta: { ip?: string; userAgent?: string }) {
    const refreshToken = randomBytes(48).toString('base64url');
    const refreshTokenHash = await this.hashToken(refreshToken);
    const session = await this.sessions.save(
      this.sessions.create({
        patientId: patient.id,
        tenantId: patient.tenantId,
        refreshTokenHash,
        ipAddress: meta.ip,
        userAgent: meta.userAgent,
        lastActiveAt: new Date(),
      }),
    );
    await this.redis.setRefreshToken(session.id, refreshTokenHash, Number(this.config.get('jwt.refreshTtl') || 2592000));
    return {
      access_token: await this.signAccessToken(patient, session.id),
      refresh_token: refreshToken,
      patient,
    };
  }

  private signAccessToken(patient: PortalPatient, sessionId: string) {
    const privateKey = this.config.get<string>('jwt.privateKey');
    if (!privateKey) throw new HttpException('JWT private key is not configured', HttpStatus.INTERNAL_SERVER_ERROR);
    const payload: JwtPatientPayload = {
      patient_id: patient.id,
      tenant_id: patient.tenantId,
      session_id: sessionId,
      hms_patient_id: patient.hmsPatientId,
    };
    return this.jwt.signAsync(payload, {
      privateKey,
      algorithm: 'RS256',
      expiresIn: Number(this.config.get('jwt.accessTtl') || 900),
    });
  }

  private async hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private async findHmsPatientOrReject(mobile: string, dob?: string): Promise<HmsPatient> {
    try {
      if (!dob) throw new BadRequestException('Date of birth is required');
      return await this.hms.findPatientByPortalLogin(mobile, dob);
    } catch (error) {
      if (error instanceof HttpException && error.getStatus() === HttpStatus.BAD_REQUEST) throw error;
      throw new UnauthorizedException('You are not a registered patient.');
    }
  }

  private async verifyFirebasePhoneToken(firebaseIdToken: string, mobile: string) {
    if (!this.firebaseApp) {
      throw new HttpException('Firebase service account is not configured.', HttpStatus.INTERNAL_SERVER_ERROR);
    }
    let decoded: { phone_number?: string };
    try {
      decoded = await this.firebaseApp.auth().verifyIdToken(firebaseIdToken);
    } catch {
      throw new UnauthorizedException('Invalid Firebase phone verification token');
    }
    const tokenDigits = this.onlyDigits(decoded.phone_number);
    const mobileDigits = this.onlyDigits(mobile);
    if (!tokenDigits || !mobileDigits || !tokenDigits.endsWith(mobileDigits)) {
      throw new UnauthorizedException('Firebase phone number does not match the requested mobile number');
    }
    return decoded;
  }

  private async resolvePortalTenant(hmsPatient: HmsPatient, fallbackTenantId?: string): Promise<PortalTenant> {
    const portalTenantId = this.readString(hmsPatient.raw?.portal_tenant_id);
    if (portalTenantId) {
      const tenant = await this.tenants.findOne({ where: { id: portalTenantId } });
      if (tenant) return tenant;
    }

    const hmsTenantId = this.getHmsTenantId(hmsPatient);
    if (hmsTenantId) {
      const existing = await this.tenants.findOne({ where: { hmsTenantId } });
      if (existing) return existing;

      const tenant = this.tenants.create({
        name: `SmartHMS Tenant ${hmsTenantId}`,
        subdomain: this.subdomainForHmsTenant(hmsTenantId),
        hmsTenantId,
        enabledFeaturesJson: {},
        paymentGatewaysJson: {},
      });
      try {
        return await this.tenants.save(tenant);
      } catch {
        const savedByRace = await this.tenants.findOne({ where: { hmsTenantId } });
        if (savedByRace) return savedByRace;
        throw new HttpException('Unable to map SmartHMS tenant.', HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }

    if (fallbackTenantId) {
      const fallbackTenant = await this.tenants.findOne({ where: { id: fallbackTenantId } });
      if (fallbackTenant) return fallbackTenant;
    }

    let defaultTenant = await this.tenants.findOne({ where: { subdomain: 'smarthms-default' } });
    if (!defaultTenant) {
      defaultTenant = await this.tenants.save(
        this.tenants.create({
          name: 'SmartHMS Default',
          subdomain: 'smarthms-default',
          enabledFeaturesJson: {},
          paymentGatewaysJson: {},
        }),
      );
    }
    return defaultTenant;
  }

  private withPortalTenant(hmsPatient: HmsPatient, tenantId: string): HmsPatient {
    return {
      ...hmsPatient,
      raw: {
        ...(hmsPatient.raw || {}),
        portal_tenant_id: tenantId,
      },
    };
  }

  private getHmsTenantId(hmsPatient: HmsPatient) {
    return (
      this.readString(hmsPatient.hms_tenant_id) ||
      this.readString(hmsPatient.raw?.tenant_id) ||
      this.readString(hmsPatient.raw?.tenantId) ||
      this.readString(hmsPatient.raw?.hms_tenant_id) ||
      this.readString(hmsPatient.raw?.hospital_id) ||
      this.readString(hmsPatient.raw?.hospitalId) ||
      this.readString(hmsPatient.raw?.branch_id) ||
      this.readString(hmsPatient.raw?.branchId) ||
      this.readString(hmsPatient.raw?.facility_id) ||
      this.readString(hmsPatient.raw?.facilityId)
    );
  }

  private readString(value: unknown) {
    const text = String(value ?? '').trim();
    return text && text.toLowerCase() !== 'null' && text.toLowerCase() !== 'undefined' ? text : '';
  }

  private onlyDigits(value: unknown) {
    return String(value ?? '').replace(/\D/g, '');
  }

  private subdomainForHmsTenant(hmsTenantId: string) {
    const suffix = hmsTenantId.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '') || 'tenant';
    return `smarthms-${suffix}`;
  }
}
