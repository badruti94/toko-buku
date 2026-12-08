import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('orders')
export class OrderTypeOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column({ type: 'integer', nullable: true })
  total_payment?: number | undefined;
  @Column({ type: 'integer', nullable: true })
  payment_number?: string | undefined;
  @Column({ type: 'timestamptz', nullable: true })
  expired_at?: string | undefined;
  @Column({ type: 'varchar', nullable: true })
  payment_status?: string | undefined;
  @Column()
  user_id: string;
  @Column()
  book_id: string;
}
