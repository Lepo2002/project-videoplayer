import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { AgeVerification } from '../age-verification/entities/age-verification.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, AgeVerification])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
