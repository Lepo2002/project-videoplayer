import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { AgeVerification } from './entities/age-verification.entity';
import { UsersService } from '../users/users.service';
import { AuditService } from '../audit/audit.service';
import { YotiProvider } from './providers/yoti.provider';
import { OnfidoProvider } from './providers/onfido.provider';
import { SpidProvider } from './providers/spid.provider';
import { MockProvider } from './providers/mock.provider';

export interface AgeVerificationProvider {
  initVerification(userId: string): Promise<{ verificationUrl: string; sessionId: string }>;
  verifyCallback(sessionId: string, callbackData: any): Promise<{
    isAdult: boolean;
    token: string;
    metadata?: any;
  }>;
}

@Injectable()
export class AgeVerificationService {
  private provider: AgeVerificationProvider;

  constructor(
    @InjectRepository(AgeVerification)
    private ageVerificationRepo: Repository<AgeVerification>,
    private usersService: UsersService,
    private auditService: AuditService,
    private configService: ConfigService,
    private yotiProvider: YotiProvider,
    private onfidoProvider: OnfidoProvider,
    private spidProvider: SpidProvider,
    private mockProvider: MockProvider,
  ) {
    // Select provider based on config
    const providerName = this.configService.get('AGE_PROVIDER') || 'mock';
    this.provider = this.getProvider(providerName);
  }

  private getProvider(name: string): AgeVerificationProvider {
    switch (name.toLowerCase()) {
      case 'yoti':
        return this.yotiProvider;
      case 'onfido':
        return this.onfidoProvider;
      case 'spid':
        return this.spidProvider;
      case 'mock':
        return this.mockProvider;
      default:
        throw new Error(`Unknown age verification provider: ${name}`);
    }
  }

  /**
   * Inizia processo di verifica età
   * Restituisce URL dove l'utente deve completare la verifica
   */
  async initiateVerification(userId: string, ipHash: string): Promise<any> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if already verified and valid
    const existingVerification = await this.getCurrentVerification(userId);
    if (existingVerification && existingVerification.verificationStatus === 'valid') {
      throw new BadRequestException('User already verified');
    }

    // Initiate with external provider
    const { verificationUrl, sessionId } = await this.provider.initVerification(userId);

    // Audit log
    await this.auditService.log({
      actionType: 'age_verification.initiated',
      userId,
      ipHash,
      metadata: { provider: this.configService.get('AGE_PROVIDER'), sessionId },
    });

    return {
      verificationUrl,
      sessionId,
      message: 'Please complete age verification at the provided URL',
    };
  }

  /**
   * Callback dal provider esterno dopo verifica completata
   */
  async handleCallback(sessionId: string, callbackData: any, ipHash: string): Promise<any> {
    // Verify with provider
    const result = await this.provider.verifyCallback(sessionId, callbackData);

    // Extract userId from metadata (provider should include it)
    const userId = callbackData.userId || result.metadata?.userId;
    if (!userId) {
      throw new BadRequestException('User ID not found in callback');
    }

    // Revoke any existing verification
    await this.revokeExistingVerifications(userId);

    // Create new verification record
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + 
      parseInt(this.configService.get('AGE_VERIFICATION_EXPIRY_MONTHS') || '12')
    );

    const verification = this.ageVerificationRepo.create({
      userId,
      provider: this.configService.get('AGE_PROVIDER'),
      verificationToken: result.token,
      isAdult: result.isAdult,
      expiresAt,
      verificationStatus: 'valid',
      providerMetadata: result.metadata || {},
    });

    await this.ageVerificationRepo.save(verification);

    // Update user account status
    if (result.isAdult) {
      await this.usersService.updateAccountStatus(userId, 'active');
    } else {
      await this.usersService.updateAccountStatus(userId, 'suspended');
    }

    // Audit log
    await this.auditService.log({
      actionType: 'age_verification.completed',
      userId,
      ipHash,
      metadata: { 
        isAdult: result.isAdult,
        provider: this.configService.get('AGE_PROVIDER'),
      },
    });

    return {
      isAdult: result.isAdult,
      status: result.isAdult ? 'verified' : 'failed',
      message: result.isAdult 
        ? 'Age verification successful' 
        : 'Age verification failed - user is not 18+',
    };
  }

  /**
   * Get current valid verification for user
   */
  async getCurrentVerification(userId: string): Promise<AgeVerification | null> {
    return this.ageVerificationRepo.findOne({
      where: {
        userId,
        verificationStatus: 'valid',
      },
    });
  }

  /**
   * Check if user has valid age verification
   */
  async isUserVerified(userId: string): Promise<boolean> {
    const verification = await this.getCurrentVerification(userId);

    if (!verification) {
      return false;
    }

    // Check expiration
    if (new Date() > verification.expiresAt) {
      await this.ageVerificationRepo.update(
        { verificationId: verification.verificationId },
        { verificationStatus: 'expired' },
      );
      return false;
    }

    return verification.isAdult;
  }

  /**
   * Revoke existing verifications when new one is created
   */
  private async revokeExistingVerifications(userId: string): Promise<void> {
    await this.ageVerificationRepo.update(
      { userId, verificationStatus: 'valid' },
      { verificationStatus: 'revoked' },
    );
  }

  /**
   * Get verification status for user
   */
  async getVerificationStatus(userId: string): Promise<any> {
    const verification = await this.getCurrentVerification(userId);

    if (!verification) {
      return {
        isVerified: false,
        status: 'not_verified',
        message: 'No age verification found',
      };
    }

    const isExpired = new Date() > verification.expiresAt;
    if (isExpired) {
      return {
        isVerified: false,
        status: 'expired',
        expiresAt: verification.expiresAt,
        message: 'Age verification has expired',
      };
    }

    return {
      isVerified: verification.isAdult,
      status: verification.isAdult ? 'verified' : 'failed',
      verifiedAt: verification.verifiedAt,
      expiresAt: verification.expiresAt,
      provider: verification.provider,
    };
  }
}
