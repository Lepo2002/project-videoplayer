import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { AuditService } from '../audit/audit.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private auditService: AuditService,
  ) {}

  /**
   * Register new user
   * User must complete age verification before full access
   */
  async register(registerDto: RegisterDto, ipHash: string): Promise<any> {
    // Check if username exists
    const existingUser = await this.usersService.findByUsername(registerDto.username);
    if (existingUser) {
      throw new BadRequestException('Username already exists');
    }

    // Hash password with Argon2id
    const passwordHash = await argon2.hash(registerDto.password, {
      type: argon2.argon2id,
      memoryCost: 65536, // 64MB
      timeCost: 3,
      parallelism: 4,
    });

    // Hash email if provided (for optional recovery)
    let emailHash: string | undefined;
    if (registerDto.email) {
      emailHash = await argon2.hash(registerDto.email);
    }

    // Create user with pending age verification
    const user = await this.usersService.create({
      username: registerDto.username,
      passwordHash,
      emailHash,
      accountStatus: 'age_verification_pending',
    });

    // Audit log
    await this.auditService.log({
      actionType: 'user.register',
      userId: user.userId,
      ipHash,
      metadata: { username: user.username },
    });

    return {
      userId: user.userId,
      username: user.username,
      accountStatus: user.accountStatus,
      message: 'Registration successful. Please complete age verification.',
    };
  }

  /**
   * Login user
   * Only allowed if age verification is valid
   */
  async login(loginDto: LoginDto, ipHash: string): Promise<any> {
    const user = await this.validateUser(loginDto.username, loginDto.password);

    // Check age verification status
    const isAgeVerified = await this.usersService.isAgeVerified(user.userId);
    if (!isAgeVerified) {
      throw new UnauthorizedException('Age verification required or expired');
    }

    // Generate tokens
    const tokens = await this.generateTokens(user);

    // Update last activity
    await this.usersService.updateLastActivity(user.userId);

    // Audit log
    await this.auditService.log({
      actionType: 'user.login',
      userId: user.userId,
      ipHash,
      metadata: { success: true },
    });

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        userId: user.userId,
        username: user.username,
      },
    };
  }

  /**
   * Validate user credentials
   */
  async validateUser(username: string, password: string): Promise<User> {
    const user = await this.usersService.findByUsername(username);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await argon2.verify(user.passwordHash, password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.accountStatus === 'suspended' || user.accountStatus === 'deleted') {
      throw new UnauthorizedException('Account is not active');
    }

    return user;
  }

  /**
   * Generate JWT access + refresh tokens
   */
  async generateTokens(user: User): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = {
      sub: user.userId,
      username: user.username,
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
    });

    return { accessToken, refreshToken };
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const user = await this.usersService.findById(payload.sub);
      if (!user || user.accountStatus !== 'active') {
        throw new UnauthorizedException('Invalid token');
      }

      const newAccessToken = this.jwtService.sign({
        sub: user.userId,
        username: user.username,
      });

      return { accessToken: newAccessToken };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
