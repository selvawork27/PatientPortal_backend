import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PortalAuditLog, PortalTenant } from '../entities';
import { RedisService } from './redis.service';
import { TenantGuard } from './guards/tenant.guard';
import { AuditLogInterceptor } from './interceptors/audit-log.interceptor';
import { firebaseAdminProvider } from './firebase-admin.provider';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([PortalAuditLog, PortalTenant])],
  providers: [RedisService, TenantGuard, AuditLogInterceptor, firebaseAdminProvider],
  exports: [RedisService, TenantGuard, AuditLogInterceptor, firebaseAdminProvider],
})
export class CommonModule {}
