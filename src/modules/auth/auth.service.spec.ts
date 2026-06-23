import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';

function repoMock() {
  return {
    insert: jest.fn(),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
    findOne: jest.fn(),
    findOneByOrFail: jest.fn(),
    create: jest.fn((value) => value),
    merge: jest.fn((target, value) => Object.assign(target, value)),
    save: jest.fn(async (value) => ({ id: value.id || 'new-id', ...value })),
  };
}

describe('AuthService', () => {
  const patients = repoMock();
  const otps = repoMock();
  const sessions = repoMock();
  const tenants = repoMock();
  const redis = {
    getAttempts: jest.fn(),
    setOtp: jest.fn(),
    getOtp: jest.fn(),
    setOtpPatient: jest.fn(),
    getOtpPatient: jest.fn(),
    incrementAttempts: jest.fn(),
    deleteOtp: jest.fn().mockResolvedValue(undefined),
    setRefreshToken: jest.fn(),
    deleteRefreshToken: jest.fn(),
    isLoginLocked: jest.fn(),
    incrementLoginFailures: jest.fn(),
    clearLoginFailures: jest.fn(),
  };
  const hms = { findPatientByPortalLogin: jest.fn() };
  const notifications = { sendSms: jest.fn() };
  const config = { get: jest.fn((key: string) => ({ 'jwt.privateKey': 'private', 'jwt.accessTtl': 900, 'jwt.refreshTtl': 2592000 }[key])) };
  const jwt = { signAsync: jest.fn().mockResolvedValue('access-token') } as unknown as JwtService;
  const firebase = {
    auth: jest.fn(() => ({
      verifyIdToken: jest.fn().mockResolvedValue({ phone_number: '+260971000000' }),
    })),
  };
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    tenants.findOne.mockImplementation(async ({ where }: any) => {
      if (where?.hmsTenantId === 'hms-tenant-1' || where?.id === 'tenant-1') {
        return {
          id: 'tenant-1',
          name: 'SmartHMS Tenant hms-tenant-1',
          subdomain: 'smarthms-hms-tenant-1',
          hmsTenantId: 'hms-tenant-1',
        };
      }
      return null;
    });
    tenants.save.mockImplementation(async (value) => ({ id: 'tenant-1', ...value }));
    hms.findPatientByPortalLogin.mockResolvedValue({
      hms_patient_id: 'MRN1',
      hms_tenant_id: 'hms-tenant-1',
      mobile: '260971000000',
      email: 'p@example.com',
      raw: { hms_token: 'hms-token', tenant_id: 'hms-tenant-1' },
    });
    service = new AuthService(
      patients as any,
      otps as any,
      sessions as any,
      tenants as any,
      redis as any,
      jwt,
      config as any,
      hms as any,
      notifications as any,
      firebase as any,
    );
  });

  it('validates the HMS patient and stores pending Firebase phone login context', async () => {
    redis.getAttempts.mockResolvedValue(0);
    await service.requestOtp({ mobile: '260971000000', dob: '01011990' });

    expect(redis.setOtpPatient).toHaveBeenCalledWith(
      '260971000000',
      expect.objectContaining({ hms_patient_id: 'MRN1', raw: expect.objectContaining({ portal_tenant_id: 'tenant-1' }) }),
      300,
    );
    expect(otps.insert).toHaveBeenCalledWith(expect.objectContaining({ mobile: '260971000000', attempts: 0 }));
    expect(notifications.sendSms).not.toHaveBeenCalled();
  });

  it('rejects a Firebase token for another phone number', async () => {
    firebase.auth.mockReturnValueOnce({
      verifyIdToken: jest.fn().mockResolvedValue({ phone_number: '+260970999999' }),
    });

    await expect(service.verifyOtp({ mobile: '260971000000', dob: '01011990', firebase_id_token: 'firebase-token' }, {})).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('upserts the HMS patient and issues tokens on Firebase phone success', async () => {
    redis.getOtpPatient.mockResolvedValue({
      hms_patient_id: 'MRN1',
      hms_tenant_id: 'hms-tenant-1',
      mobile: '260971000000',
      email: 'p@example.com',
      raw: { hms_token: 'hms-token', tenant_id: 'hms-tenant-1', portal_tenant_id: 'tenant-1' },
    });
    patients.findOne.mockResolvedValue(null);

    const result = await service.verifyOtp({ mobile: '260971000000', dob: '01011990', firebase_id_token: 'firebase-token' }, { ip: '127.0.0.1' });

    expect(redis.deleteOtp).toHaveBeenCalledWith('260971000000');
    expect(patients.save).toHaveBeenCalledWith(
      expect.objectContaining({
        tenantId: 'tenant-1',
        hmsPatientId: 'MRN1',
        hmsProfileJson: { hms_token: 'hms-token', tenant_id: 'hms-tenant-1', portal_tenant_id: 'tenant-1' },
      }),
    );
    expect(result).toEqual(expect.objectContaining({ access_token: 'access-token', refresh_token: expect.any(String) }));
  });
});
