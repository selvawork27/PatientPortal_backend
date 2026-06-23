import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly client: Redis;

  constructor(config: ConfigService) {
    this.client = new Redis(config.get<string>('redis.url') || 'redis://localhost:6379', {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
    });
  }

  async onModuleDestroy() {
    await this.client.quit().catch(() => undefined);
  }

  async setOtp(mobile: string, otpHash: string, ttlSeconds: number) {
    await this.client.set(`otp:${mobile}`, otpHash, 'EX', ttlSeconds);
  }

  async getOtp(mobile: string) {
    return this.client.get(`otp:${mobile}`);
  }

  async incrementAttempts(mobile: string) {
    const key = `otp_attempts:${mobile}`;
    const attempts = await this.client.incr(key);
    if (attempts === 1) await this.client.expire(key, 900);
    return attempts;
  }

  async getAttempts(mobile: string) {
    return Number((await this.client.get(`otp_attempts:${mobile}`)) || 0);
  }

  async deleteOtp(mobile: string) {
    await this.client.del(`otp:${mobile}`, `otp_patient:${mobile}`);
  }

  async setOtpPatient(mobile: string, patient: unknown, ttlSeconds: number) {
    await this.client.set(`otp_patient:${mobile}`, JSON.stringify(patient), 'EX', ttlSeconds);
  }

  async getOtpPatient<T>(mobile: string): Promise<T | null> {
    const value = await this.client.get(`otp_patient:${mobile}`);
    return value ? (JSON.parse(value) as T) : null;
  }

  async setRefreshToken(sessionId: string, tokenHash: string, ttlSeconds: number) {
    await this.client.set(`refresh:${sessionId}`, tokenHash, 'EX', ttlSeconds);
  }

  async deleteRefreshToken(sessionId: string) {
    await this.client.del(`refresh:${sessionId}`);
  }

  async getLoginFailures(patientId: string) {
    return Number((await this.client.get(`login_fail:${patientId}`)) || 0);
  }

  async incrementLoginFailures(patientId: string) {
    const attempts = await this.client.incr(`login_fail:${patientId}`);
    if (attempts === 1) await this.client.expire(`login_fail:${patientId}`, 1800);
    if (attempts >= 5) await this.client.set(`login_lock:${patientId}`, '1', 'EX', 1800);
    return attempts;
  }

  async clearLoginFailures(patientId: string) {
    await this.client.del(`login_fail:${patientId}`, `login_lock:${patientId}`);
  }

  async isLoginLocked(patientId: string) {
    return (await this.client.get(`login_lock:${patientId}`)) === '1';
  }
}
