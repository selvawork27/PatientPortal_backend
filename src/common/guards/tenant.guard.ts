import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PortalTenant } from '../../entities';
import { AuthenticatedRequest } from '../request-context';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(@InjectRepository(PortalTenant) private readonly tenants: Repository<PortalTenant>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const tenantId = request.user?.tenant_id;
    if (!tenantId) throw new UnauthorizedException('Tenant missing');
    const tenant = await this.tenants.findOne({ where: { id: tenantId } });
    if (!tenant) throw new UnauthorizedException('Tenant not active');
    return true;
  }
}
