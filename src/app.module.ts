import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';
import redisConfig from './config/redis.config';
import { CommonModule } from './common/common.module';
import { ResponseTransformInterceptor } from './common/interceptors/response-transform.interceptor';
import { portalEntities } from './entities';
import { AuthModule } from './modules/auth/auth.module';
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { RecordsModule } from './modules/records/records.module';
import { BillingModule } from './modules/billing/billing.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { MessagesModule } from './modules/messages/messages.module';
import { ConsentModule } from './modules/consent/consent.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { MonitoringModule } from './modules/monitoring/monitoring.module';
import { DependentsModule } from './modules/dependents/dependents.module';
import { TeleRadiologyModule } from './modules/tele-radiology/tele-radiology.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, redisConfig, jwtConfig],
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('database.host'),
        port: config.get<number>('database.port'),
        username: config.get<string>('database.user'),
        password: config.get<string>('database.pass'),
        database: config.get<string>('database.name'),
        entities: portalEntities,
        synchronize: false,
        autoLoadEntities: true,
      }),
    }),
    JwtModule.register({ global: true }),
    CommonModule,
    AuthModule,
    AppointmentsModule,
    RecordsModule,
    BillingModule,
    NotificationsModule,
    MessagesModule,
    ConsentModule,
    DocumentsModule,
    MonitoringModule,
    DependentsModule,
    TeleRadiologyModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: ResponseTransformInterceptor },
  ],
})
export class AppModule {}
