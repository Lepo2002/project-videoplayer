import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { AgeVerificationService } from './age-verification.service';
import { AgeVerificationController } from './age-verification.controller';
import { AgeVerification } from './entities/age-verification.entity';
import { YotiProvider } from './providers/yoti.provider';
import { OnfidoProvider } from './providers/onfido.provider';
import { SpidProvider } from './providers/spid.provider';
import { MockProvider } from './providers/mock.provider';
import { UsersModule } from '../users/users.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AgeVerification]),
    HttpModule,
    UsersModule,
    AuditModule,
  ],
  providers: [
    AgeVerificationService,
    YotiProvider,
    OnfidoProvider,
    SpidProvider,
    MockProvider,
  ],
  controllers: [AgeVerificationController],
  exports: [AgeVerificationService],
})
export class AgeVerificationModule {}
