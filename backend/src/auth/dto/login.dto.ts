import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'user123' })
  @IsString()
  username: string;

  @ApiProperty({ example: 'SecureP@ssw0rd!' })
  @IsString()
  password: string;
}
