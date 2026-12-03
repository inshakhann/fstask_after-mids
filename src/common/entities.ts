import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne,
  PrimaryColumn, PrimaryGeneratedColumn, Unique,
} from 'typeorm';

// Postgres returns NUMERIC as string; convert to number
const numeric = { to: (v: number) => v, from: (v: string | null) => (v === null ? v : parseFloat(v)) };

export interface OrderLine { productId: number; name: string; price: number; qty: number; }

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id!: number;
  @Column() name!: string;
  @Column({ unique: true }) email!: string;
  @Column({ name: 'password_hash' }) passwordHash!: string;
  @Column({ default: 'customer' }) role!: string;
  @CreateDateColumn({ name: 'created_at' }) createdAt!: Date;
}

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn() id!: number;
  @Column() name!: string;
  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: numeric }) price!: number;
  @Column() category!: string;
  @Column({ type: 'text' }) description!: string;
  @Column() image!: string;
}

@Entity('cart_items')
@Unique(['userId', 'productId'])
export class CartItem {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ name: 'user_id' }) userId!: number;
  @Column({ name: 'product_id' }) productId!: number;
  @ManyToOne(() => Product, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product!: Product;
  @Column({ type: 'int' }) qty!: number;
}

@Entity('orders')
export class Order {
  @PrimaryColumn() id!: string;
  @Column({ name: 'user_id' }) userId!: number;
  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: numeric }) total!: number;
  @Column() address!: string;
  @Column() city!: string;
  @Column({ name: 'postal_code' }) postalCode!: string;
  @Column() payment!: string;
  @Column({ type: 'jsonb' }) items!: OrderLine[];
  @CreateDateColumn({ name: 'created_at' }) createdAt!: Date;
}

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ name: 'product_id' }) productId!: number;
  @Column({ name: 'user_id', type: 'int', nullable: true }) userId!: number | null;
  @Column() name!: string;
  @Column({ type: 'int' }) rating!: number;
  @Column({ type: 'text' }) text!: string;
  @CreateDateColumn({ name: 'created_at' }) createdAt!: Date;
}

@Entity('refresh_sessions')
export class RefreshSession {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'user_id' }) userId!: number;
  @Column({ name: 'token_hash' }) tokenHash!: string;
  @Column({ name: 'expires_at', type: 'timestamptz' }) expiresAt!: Date;
  @Column({ default: false }) revoked!: boolean;
  @CreateDateColumn({ name: 'created_at' }) createdAt!: Date;
}

export const ALL_ENTITIES = [User, Product, CartItem, Order, Review, RefreshSession];
