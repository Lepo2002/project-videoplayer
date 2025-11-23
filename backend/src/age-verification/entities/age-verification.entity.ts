import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('age_verifications')
export class AgeVerification {
  @PrimaryGeneratedColumn('uuid')
  verificationId: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ length: 50 })
  provider: string;

  @Column({ length: 255 })
  verificationToken: string;

  @Column({ type: 'boolean' })
  isAdult: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  verifiedAt: Date;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  @Column({ 
    type: 'varchar', 
    length: 20, 
    default: 'valid',
  })
  verificationStatus: 'valid' | 'expired' | 'revoked';

  @Column({ type: 'jsonb', nullable: true })
  providerMetadata: Record<string, any>;
}
