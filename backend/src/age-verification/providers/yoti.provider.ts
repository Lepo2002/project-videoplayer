import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AgeVerificationProvider } from '../age-verification.service';

/**
 * Yoti Age Verification Provider
 * https://developers.yoti.com/age-verification
 */
@Injectable()
export class YotiProvider implements AgeVerificationProvider {
  private readonly apiUrl = 'https://api.yoti.com/idverify/v1';

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
  ) {}

  async initVerification(userId: string): Promise<{ verificationUrl: string; sessionId: string }> {
    const sdkId = this.configService.get('YOTI_CLIENT_SDK_ID');
    const scenarioId = this.configService.get('YOTI_SCENARIO_ID') || 'AGE_VERIFICATION_18_PLUS';

    try {
      // Create Yoti session
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.apiUrl}/sessions`,
          {
            client_session_token_ttl: 600,
            requested_checks: [
              {
                type: 'ID_DOCUMENT_AUTHENTICITY',
              },
              {
                type: 'AGE_VERIFICATION',
                config: {
                  age_threshold: 18,
                },
              },
            ],
            requested_tasks: [
              {
                type: 'ID_DOCUMENT_TEXT_DATA_EXTRACTION',
              },
            ],
            user_tracking_id: userId,
          },
          {
            headers: {
              'X-Yoti-Auth-Id': sdkId,
              'Content-Type': 'application/json',
            },
          },
        ),
      );

      const sessionId = response.data.session_id;
      const verificationUrl = `https://api.yoti.com/idverify/v1/web/sessions/${sessionId}`;

      return { verificationUrl, sessionId };
    } catch (error) {
      console.error('Yoti init error:', error);
      throw new Error('Failed to initialize Yoti verification');
    }
  }

  async verifyCallback(sessionId: string, callbackData: any): Promise<{
    isAdult: boolean;
    token: string;
    metadata?: any;
  }> {
    const sdkId = this.configService.get('YOTI_CLIENT_SDK_ID');

    try {
      // Get session result from Yoti
      const response = await firstValueFrom(
        this.httpService.get(`${this.apiUrl}/sessions/${sessionId}`, {
          headers: {
            'X-Yoti-Auth-Id': sdkId,
          },
        }),
      );

      const sessionData = response.data;

      // Check AGE_VERIFICATION result
      const ageCheck = sessionData.checks.find((c: any) => c.type === 'AGE_VERIFICATION');
      const isAdult = ageCheck?.report?.recommendation?.value === 'APPROVE';

      return {
        isAdult,
        token: sessionId,
        metadata: {
          yotiSessionId: sessionId,
          checkStatus: ageCheck?.state,
        },
      };
    } catch (error) {
      console.error('Yoti callback error:', error);
      throw new Error('Failed to verify Yoti callback');
    }
  }
}
