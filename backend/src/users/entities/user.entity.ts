import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  userId: string;

  @Column({ unique: true, length: 50 })
  username: string;

  @Column({ unique: true, length: 128, nullable: true })
  emailHash: string | null;

  @Column({ length: 255 })
  passwordHash: string;

  @Column({ 
    type: 'varchar', 
    length: 20, 
    default: 'active',
  })
  accountStatus: 'active' | 'suspended' | 'deleted' | 'age_verification_pending';

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date | null;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  lastActivityAt: Date;
}
