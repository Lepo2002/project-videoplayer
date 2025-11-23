import { Injectable } from '@nestjs/common';
import { AgeVerificationProvider } from '../age-verification.service';

/**
 * Onfido Age Verification Provider placeholder
 * Implementazione simile a Yoti - vedi documentazione Onfido
 */
@Injectable()
export class OnfidoProvider implements AgeVerificationProvider {
  async initVerification(userId: string): Promise<{ verificationUrl: string; sessionId: string }> {
    // TODO: Implement Onfido integration
    throw new Error('Onfido provider not implemented yet');
  }

  async verifyCallback(sessionId: string, callbackData: any): Promise<{
    isAdult: boolean;
    token: string;
    metadata?: any;
  }> {
    // TODO: Implement Onfido callback
    throw new Error('Onfido provider not implemented yet');
  }
}
