import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { ConsentRecord } from './entities/consent-record.entity';
import { AuditService } from '../audit/audit.service';
import { RecordConsentDto } from './dto/record-consent.dto';

@Injectable()
export class ConsentService {
  constructor(
    @InjectRepository(ConsentRecord)
    private consentRepo: Repository<ConsentRecord>,
    private auditService: AuditService,
    private configService: ConfigService,
  ) {}

  /**
   * Record user consent (for logged users or anonymous via sessionId)
   */
  async recordConsent(
    dto: RecordConsentDto,
    userId: string | null,
    sessionId: string | null,
    ipHash: string,
    userAgentHash: string,
  ): Promise<ConsentRecord> {
    // Revoke existing consent of same type
    if (userId) {
      await this.consentRepo.update(
        { userId, consentType: dto.consentType, revokedAt: null },
        { revokedAt: new Date() },
      );
    } else if (sessionId) {
      await this.consentRepo.update(
        { sessionId, consentType: dto.consentType, revokedAt: null },
        { revokedAt: new Date() },
      );
    }

    const policyVersion = this.configService.get('PRIVACY_POLICY_VERSION') || '1.0.0';

    const consent = this.consentRepo.create({
      userId,
      sessionId,
      consentType: dto.consentType,
      granted: dto.granted,
      policyVersion,
      ipHash,
      userAgentHash,
    });

    const saved = await this.consentRepo.save(consent);

    // Audit log
    await this.auditService.log({
      actionType: 'consent.recorded',
      userId,
      ipHash,
      metadata: {
        consentType: dto.consentType,
        granted: dto.granted,
        policyVersion,
      },
    });

    return saved;
  }

  /**
   * Get active consents for user
   */
  async getUserConsents(userId: string): Promise<ConsentRecord[]> {
    return this.consentRepo.find({
      where: { userId, revokedAt: null },
      order: { grantedAt: 'DESC' },
    });
  }

  /**
   * Get active consents for session (anonymous users)
   */
  async getSessionConsents(sessionId: string): Promise<ConsentRecord[]> {
    return this.consentRepo.find({
      where: { sessionId, revokedAt: null },
      order: { grantedAt: 'DESC' },
    });
  }

  /**
   * Check if user has granted specific consent
   */
  async hasConsent(
    consentType: string,
    userId: string | null,
    sessionId: string | null,
  ): Promise<boolean> {
    const where: any = { consentType, granted: true, revokedAt: null };

    if (userId) {
      where.userId = userId;
    } else if (sessionId) {
      where.sessionId = sessionId;
    } else {
      return false;
    }

    const consent = await this.consentRepo.findOne({ where });
    return !!consent;
  }

  /**
   * Revoke consent
   */
  async revokeConsent(consentId: string, userId: string): Promise<void> {
    await this.consentRepo.update(
      { consentId, userId },
      { revokedAt: new Date() },
    );

    await this.auditService.log({
      actionType: 'consent.revoked',
      userId,
      entityType: 'consent',
      entityId: consentId,
    });
  }

  /**
   * Migrate session consents to user account (on login/register)
   */
  async migrateSessionToUser(sessionId: string, userId: string): Promise<void> {
    await this.consentRepo.update(
      { sessionId, userId: null },
      { userId, sessionId: null },
    );
  }
}
