import { IsString, IsBoolean, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RecordConsentDto {
  @ApiProperty({ 
    enum: ['essential', 'analytics', 'marketing', 'profiling'],
    example: 'analytics',
  })
  @IsString()
  @IsIn(['essential', 'analytics', 'marketing', 'profiling'])
  consentType: 'essential' | 'analytics' | 'marketing' | 'profiling';

  @ApiProperty({ example: true })
  @IsBoolean()
  granted: boolean;
}
