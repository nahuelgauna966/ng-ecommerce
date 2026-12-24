import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { OrderDetail } from '../order-details/order-detail.entity';
import { Payment } from '../payments/payment.entity';

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status!: OrderStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total!: number;

  @Column({ type: 'varchar', length: 120, nullable: true })
  guestName!: string | null;

  @Column({ type: 'varchar', length: 254, nullable: true })
  guestEmail!: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  guestPhone!: string | null;

  @Column({ type: 'varchar', length: 11, nullable: true, select: false })
  guestDniCuit!: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  shippingStreet!: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  shippingStreetNumber!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  shippingCity!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  shippingProvince!: string | null;

  @Column({ type: 'varchar', length: 12, nullable: true })
  shippingPostalCode!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  shippingUnit!: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  shippingReference!: string | null;

  @ManyToOne(() => User, (user: User) => user.orders, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  user!: User | null;

  @OneToMany(
    () => OrderDetail,
    (orderDetail: OrderDetail) => orderDetail.order,
    { cascade: true },
  )
  orderDetails!: OrderDetail[];

  @OneToOne(() => Payment, (payment: Payment) => payment.order, {
    cascade: true,
  })
  payment!: Payment;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
