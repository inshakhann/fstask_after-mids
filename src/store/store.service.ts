import { BadRequestException, ForbiddenException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CartItem, Order, Product, Review } from '../common/entities';

const SEED_PRODUCTS = [
  ['Stoneware Mug Set', 34, 'Kitchen', 'Set of four hand-glazed mugs, dishwasher safe.'],
  ['Linen Throw Blanket', 68, 'Living', 'Stonewashed linen, soft from the first night.'],
  ['Oak Serving Board', 42, 'Kitchen', 'Solid oak with a hand-rubbed oil finish.'],
  ['Soy Candle, Cedar', 24, 'Living', '40-hour burn time in a reusable tin.'],
  ['Ceramic Plant Pot', 29, 'Garden', 'Drainage hole and saucer included.'],
  ['Cotton Bath Towels', 56, 'Bath', 'Two heavyweight towels in natural white.'],
  ['Brass Desk Lamp', 89, 'Living', 'Adjustable arm with warm dimmable light.'],
  ['Herb Garden Kit', 31, 'Garden', 'Basil, thyme and parsley with pots and soil.'],
] as const;

const SEED_REVIEWS = [
  { productId: 1, name: 'Amina K.', rating: 5, text: 'Sturdy, beautiful and they keep coffee hot.' },
  { productId: 2, name: 'Daniel R.', rating: 5, text: 'Gets softer with every wash. Love it.' },
  { productId: 7, name: 'Sara M.', rating: 4, text: 'Great light, arm could be a little stiffer.' },
  { productId: 4, name: 'Omar H.', rating: 5, text: 'The cedar scent fills the room without being heavy.' },
];

@Injectable()
export class StoreService implements OnModuleInit {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
    @InjectRepository(CartItem) private readonly cart: Repository<CartItem>,
    @InjectRepository(Order) private readonly orders: Repository<Order>,
    @InjectRepository(Review) private readonly reviews: Repository<Review>,
    @InjectDataSource() private readonly ds: DataSource,
  ) {}

  /** Seed products + reviews on first startup only. */
  async onModuleInit() {
    if (!(await this.products.count())) {
      const saved = await this.products.save(SEED_PRODUCTS.map(([name, price, category, description], i) =>
        this.products.create({ name, price, category, description, image: `https://picsum.photos/seed/shop${i + 1}/600/440` })));
      console.log(`Seeded ${saved.length} products`);
      if (!(await this.reviews.count())) {
        // map seed review product numbers (1-based) to the real generated ids
        await this.reviews.save(SEED_REVIEWS.map(r => this.reviews.create({ ...r, productId: saved[r.productId - 1].id, userId: null })));
        console.log(`Seeded ${SEED_REVIEWS.length} reviews`);
      }
    }
  }

  /* ---------- Products ---------- */
  async listProducts(category?: string) {
    const list = await this.products.find({ where: category ? { category } : {}, order: { id: 'ASC' } });
    const stats = await this.reviews.createQueryBuilder('r')
      .select('r.product_id', 'pid').addSelect('AVG(r.rating)', 'avg').addSelect('COUNT(*)', 'cnt')
      .groupBy('r.product_id').getRawMany<{ pid: number; avg: string; cnt: string }>();
    const by = new Map(stats.map(s => [Number(s.pid), s]));
    return list.map(p => ({
      ...p,
      avgRating: by.has(p.id) ? Math.round(parseFloat(by.get(p.id)!.avg)) : 0,
      reviewCount: by.has(p.id) ? Number(by.get(p.id)!.cnt) : 0,
    }));
  }

  async categories() {
    const rows = await this.products.createQueryBuilder('p').select('DISTINCT p.category', 'category').orderBy('p.category').getRawMany<{ category: string }>();
    return rows.map(r => r.category);
  }

  async getProduct(id: number) {
    const p = await this.products.findOne({ where: { id } });
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  /* ---------- Reviews ---------- */
  latestReviews(limit = 10) {
    return this.reviews.createQueryBuilder('r')
      .innerJoin(Product, 'p', 'p.id = r.product_id')
      .select(['r.id AS id', 'r.product_id AS "productId"', 'r.name AS name', 'r.rating AS rating', 'r.text AS text',
        'r.created_at AS "createdAt"', 'p.name AS "productName"'])
      .orderBy('r.id', 'DESC').limit(Math.min(limit, 50)).getRawMany();
  }

  async productReviews(productId: number) {
    await this.getProduct(productId);
    return this.reviews.find({ where: { productId }, order: { id: 'DESC' } });
  }

  async addReview(productId: number, userId: number | null, defaultName: string | undefined, b: { name?: string; rating?: number; text?: string }) {
    await this.getProduct(productId);
    const name = String(b.name ?? defaultName ?? '').trim();
    const text = String(b.text ?? '').trim();
    const rating = Number(b.rating);
    if (!name || !text) throw new BadRequestException('Name and review text are required');
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new BadRequestException('Rating must be 1-5');
    return this.reviews.save(this.reviews.create({ productId, userId, name, rating, text }));
  }

  async deleteReview(id: number, userId: number) {
    const r = await this.reviews.findOne({ where: { id } });
    if (!r) throw new NotFoundException('Review not found');
    if (r.userId !== userId) throw new ForbiddenException('You can only delete your own reviews');
    await this.reviews.delete(id);
  }

  /* ---------- Cart ---------- */
  async getCart(userId: number) {
    const rows = await this.cart.find({ where: { userId }, order: { id: 'ASC' } });
    const items = rows.map(c => ({
      productId: c.productId, name: c.product.name, price: c.product.price, image: c.product.image,
      qty: c.qty, lineTotal: +(c.product.price * c.qty).toFixed(2),
    }));
    return { items, subtotal: +items.reduce((s, i) => s + i.lineTotal, 0).toFixed(2) };
  }

  async addToCart(userId: number, productId: number, qty = 1) {
    if (!Number.isInteger(qty) || qty < 1) throw new BadRequestException('qty must be a positive integer');
    await this.getProduct(productId);
    const row = await this.cart.findOne({ where: { userId, productId } });
    if (row) { row.qty += qty; await this.cart.update(row.id, { qty: row.qty }); }
    else await this.cart.insert({ userId, productId, qty });
    return this.getCart(userId);
  }

  async setQty(userId: number, productId: number, qty: number) {
    if (!Number.isInteger(qty)) throw new BadRequestException('qty must be a number');
    const row = await this.cart.findOne({ where: { userId, productId } });
    if (!row) throw new NotFoundException('Item not in cart');
    if (qty < 1) await this.cart.delete(row.id); else await this.cart.update(row.id, { qty });
    return this.getCart(userId);
  }

  async removeFromCart(userId: number, productId: number) {
    const r = await this.cart.delete({ userId, productId });
    if (!r.affected) throw new NotFoundException('Item not in cart');
    return this.getCart(userId);
  }

  async clearCart(userId: number) {
    await this.cart.delete({ userId });
    return this.getCart(userId);
  }

  /* ---------- Orders ---------- */
  async placeOrder(userId: number, b: { address?: string; city?: string; postalCode?: string; payment?: string }) {
    const address = String(b.address ?? '').trim(), city = String(b.city ?? '').trim(), postalCode = String(b.postalCode ?? '').trim();
    if (!address || !city || !postalCode) throw new BadRequestException('Address, city and postal code are required');
    const payment = b.payment ?? 'Cash on delivery';
    if (!['Cash on delivery', 'Card (demo, not charged)'].includes(payment)) throw new BadRequestException('Unsupported payment method');

    return this.ds.transaction(async m => {
      const rows = await m.find(CartItem, { where: { userId } });
      if (!rows.length) throw new BadRequestException('Your cart is empty');
      const items = rows.map(c => ({ productId: c.productId, name: c.product.name, price: c.product.price, qty: c.qty }));
      const total = +items.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2); // prices come from the DB
      const id = 'NG-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
      const order = await m.save(Order, m.create(Order, { id, userId, total, address, city, postalCode, payment, items }));
      await m.delete(CartItem, { userId });
      return order;
    });
  }

  myOrders(userId: number) { return this.orders.find({ where: { userId }, order: { createdAt: 'DESC' } }); }

  async myOrder(userId: number, id: string) {
    const o = await this.orders.findOne({ where: { id, userId } });
    if (!o) throw new NotFoundException('Order not found');
    return o;
  }
}
