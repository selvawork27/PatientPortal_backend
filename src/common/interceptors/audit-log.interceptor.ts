import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Observable, tap } from 'rxjs';
import { Repository } from 'typeorm';
import { PortalAuditLog, AuditAction } from '../../entities';
import { AuthenticatedRequest } from '../request-context';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(@InjectRepository(PortalAuditLog) private readonly audits: Repository<PortalAuditLog>) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    return next.handle().pipe(
      tap(() => {
        const user = request.user;
        if (!user?.tenant_id) return;
        const route = `${request.method} ${request.route?.path || request.path}`;
        const action = this.mapAction(route);
        if (!action) return;
        void this.audits
          .insert({
            patientId: user.patient_id,
            tenantId: user.tenant_id,
            action,
            entityType: request.params?.id ? request.path.split('/')[1] : undefined,
            entityId: request.params?.id ? String(request.params.id) : undefined,
            ipAddress: request.ip,
          })
          .catch(() => undefined);
      }),
    );
  }

  private mapAction(route: string): AuditAction | undefined {
    if (route.includes('/records')) return AuditAction.RECORD_VIEW;
    if (route.includes('/pdf') || route.includes('/receipt') || route.includes('/documents')) return AuditAction.DOWNLOAD;
    if (route.includes('/billing/payments')) return AuditAction.PAYMENT;
    if (route.includes('/consent')) return AuditAction.CONSENT;
    return undefined;
  }
}
