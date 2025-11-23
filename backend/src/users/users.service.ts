import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { AgeVerification } from '../age-verification/entities/age-verification.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(AgeVerification)
    private ageVerificationRepo: Repository<AgeVerification>,
  ) {}

  async create(data: Partial<User>): Promise<User> {
    const user = this.userRepo.create(data);
    return this.userRepo.save(user);
  }

  async findById(userId: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { userId, deletedAt: null } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { username, deletedAt: null } });
  }

  async updateAccountStatus(userId: string, status: string): Promise<void> {
    await this.userRepo.update({ userId }, { accountStatus: status as any });
  }

  async updateLastActivity(userId: string): Promise<void> {
    await this.userRepo.update({ userId }, { lastActivityAt: new Date() });
  }

  async isAgeVerified(userId: string): Promise<boolean> {
    const verification = await this.ageVerificationRepo.findOne({
      where: {
        userId,
        verificationStatus: 'valid',
        isAdult: true,
      },
    });

    if (!verification) {
      return false;
    }

    // Check expiration
    return new Date() < verification.expiresAt;
  }
}
