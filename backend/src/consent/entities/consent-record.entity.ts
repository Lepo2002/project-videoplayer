import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('consent_records')
export class ConsentRecord {
  @PrimaryGeneratedColumn('uuid')
  consentId: string;

  @Column({ type: 'uuid', nullable: true })
  userId: string | null;

  @Column({ type: 'varchar', length: 128, nullable: true })
  sessionId: string | null;

  @Column({ 
    type: 'varchar', 
    length: 50,
  })
  consentType: 'essential' | 'analytics' | 'marketing' | 'profiling';

  @Column({ type: 'boolean' })
  granted: boolean;

  @Column({ type: 'varchar', length: 20 })
  policyVersion: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  ipHash: string | null;

  @Column({ type: 'varchar', length: 128, nullable: true })
  userAgentHash: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  grantedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  revokedAt: Date | null;
}
