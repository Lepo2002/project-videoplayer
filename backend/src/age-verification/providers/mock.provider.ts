import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AgeVerificationProvider } from '../age-verification.service';

/**
 * Mock provider per development/testing
 * NON USARE IN PRODUZIONE
 */
@Injectable()
export class MockProvider implements AgeVerificationProvider {
  constructor(private configService: ConfigService) {}

  async initVerification(userId: string): Promise<{ verificationUrl: string; sessionId: string }> {
    const sessionId = `mock_${Date.now()}_${userId}`;
    const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';

    // Simula URL di verifica che punta a una pagina mock nel frontend
    const verificationUrl = `${frontendUrl}/age-verification/mock?session=${sessionId}&user=${userId}`;

    return { verificationUrl, sessionId };
  }

  async verifyCallback(sessionId: string, callbackData: any): Promise<{
    isAdult: boolean;
    token: string;
    metadata?: any;
  }> {
    // Simula delay
    const delay = parseInt(this.configService.get('AGE_MOCK_DELAY_MS') || '2000');
    await new Promise(resolve => setTimeout(resolve, delay));

    // Simula approval rate (default 90%)
    const approvalRate = parseFloat(this.configService.get('AGE_MOCK_APPROVAL_RATE') || '0.9');
    const isAdult = Math.random() < approvalRate;

    return {
      isAdult,
      token: sessionId,
      metadata: {
        mockProvider: true,
        timestamp: new Date().toISOString(),
      },
    };
  }
}
