import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { AuditLog } from './entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditRepo: Repository<AuditLog>,
    private configService: ConfigService,
  ) {}

  async log(data: {
    actionType: string;
    userId?: string;
    entityType?: string;
    entityId?: string;
    ipHash?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    const retentionMonths = parseInt(
      this.configService.get('AUDIT_LOG_RETENTION_MONTHS') || '12'
    );

    const retentionUntil = new Date();
    retentionUntil.setMonth(retentionUntil.getMonth() + retentionMonths);

    const log = this.auditRepo.create({
      ...data,
      retentionUntil,
    });

    await this.auditRepo.save(log);
  }

  async cleanup(): Promise<number> {
    const result = await this.auditRepo
      .createQueryBuilder()
      .delete()
      .where('retentionUntil < :now', { now: new Date() })
      .execute();

    return result.affected || 0;
  }
}
