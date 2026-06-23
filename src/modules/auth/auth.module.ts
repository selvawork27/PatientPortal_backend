import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PortalOtp, PortalPatient, PortalSession, PortalTenant } from '../../entities';
import { SmartHMSModule } from '../../integrations/smarthms/smarthms.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { JwtStrategy } from '../../auth/jwt.strategy';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([PortalOtp, PortalPatient, PortalSession, PortalTenant]),
    SmartHMSModule,
    forwardRef(() => NotificationsModule),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
