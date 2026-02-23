import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { APP_GUARD } from '@nestjs/core';
import { AppDataSource } from './config/typeorm.config';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { PointRecordModule } from './modules/point-record/point-record.module';
import { CompanyModule } from './modules/company/company.module';
import { TeamModule } from './modules/team/team.module';
import { AdjustmentRequestModule } from './modules/adjustment-request/adjustment-request.module';
import { NotificationModule } from './modules/notification/notification.module';
import { AuditLogModule } from './modules/audit-log/audit-log.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({ ...AppDataSource.options, migrationsRun: true }),
    ThrottlerModule.forRoot([{ name: 'global', ttl: 60000, limit: 100 }]),
    EventEmitterModule.forRoot(),
    UserModule,
    AuthModule,
    PointRecordModule,
    CompanyModule,
    TeamModule,
    AdjustmentRequestModule,
    NotificationModule,
    AuditLogModule,
  ],
  controllers: [],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
