import { Controller, Post, Get, Body, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { createHash } from 'crypto';
import { AgeVerificationService } from './age-verification.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('age-verification')
@Controller({ path: 'age-verification', version: '1' })
export class AgeVerificationController {
  constructor(private ageVerificationService: AgeVerificationService) {}

  @Post('init')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Initialize age verification process' })
  async initiate(@CurrentUser() user: any, @Req() req: Request) {
    const ipHash = createHash('sha256').update(req.ip).digest('hex');
    return this.ageVerificationService.initiateVerification(user.userId, ipHash);
  }

  @Post('callback')
  @ApiOperation({ summary: 'Callback from age verification provider' })
  async callback(@Body() callbackData: any, @Req() req: Request) {
    const ipHash = createHash('sha256').update(req.ip).digest('hex');
    const sessionId = callbackData.sessionId || callbackData.session_id;
    return this.ageVerificationService.handleCallback(sessionId, callbackData, ipHash);
  }

  @Get('status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get verification status for current user' })
  async getStatus(@CurrentUser() user: any) {
    return this.ageVerificationService.getVerificationStatus(user.userId);
  }
}
