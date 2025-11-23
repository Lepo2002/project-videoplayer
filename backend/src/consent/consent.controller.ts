import { Controller, Post, Get, Delete, Body, Param, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Request } from 'express';
import { createHash } from 'crypto';
import { ConsentService } from './consent.service';
import { RecordConsentDto } from './dto/record-consent.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('consent')
@Controller({ path: 'consent', version: '1' })
export class ConsentController {
  constructor(private consentService: ConsentService) {}

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Record consent (authenticated or anonymous)' })
  @ApiResponse({ status: 201, description: 'Consent recorded' })
  async recordConsent(
    @Body() dto: RecordConsentDto,
    @CurrentUser() user: any,
    @Req() req: Request,
  ) {
    const userId = user?.userId || null;
    const sessionId = req.session?.id || req.cookies?.sessionId || null;
    const ipHash = createHash('sha256').update(req.ip).digest('hex');
    const userAgentHash = createHash('sha256').update(req.headers['user-agent'] || '').digest('hex');

    return this.consentService.recordConsent(dto, userId, sessionId, ipHash, userAgentHash);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my active consents' })
  async getMyConsents(@CurrentUser() user: any) {
    return this.consentService.getUserConsents(user.userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke consent' })
  async revokeConsent(@Param('id') consentId: string, @CurrentUser() user: any) {
    await this.consentService.revokeConsent(consentId, user.userId);
    return { message: 'Consent revoked successfully' };
  }
}
