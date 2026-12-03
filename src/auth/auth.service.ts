import { BadRequestException, ConflictException, Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import { RefreshSession, User } from '../common/entities';

const REFRESH_DAYS = 7;
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(RefreshSession) private readonly sessions: Repository<RefreshSession>,
    private readonly jwt: JwtService,
  ) {}

  /** Seed demo accounts once (skipped when the table already has users). */
  async onModuleInit() {
    if (await this.users.count()) return;
    await this.users.save([
      this.users.create({ name: 'Demo Customer', email: 'demo@northfield.com', passwordHash: bcrypt.hashSync('demo123', 10), role: 'customer' }),
      this.users.create({ name: 'Admin User', email: 'admin@northfield.com', passwordHash: bcrypt.hashSync('admin123', 10), role: 'admin' }),
    ]);
    console.log('Seeded demo users: demo@northfield.com / demo123, admin@northfield.com / admin123');
  }

  async signup(name: string, email: string, password: string) {
    name = String(name ?? '').trim();
    email = String(email ?? '').trim().toLowerCase();
    password = String(password ?? '');
    if (!name || !emailOk(email)) throw new BadRequestException('Valid name and email are required');
    if (password.length < 6) throw new BadRequestException('Password must be at least 6 characters');
    if (await this.users.findOne({ where: { email } })) throw new ConflictException('That email is already registered');
    const user = await this.users.save(this.users.create({ name, email, passwordHash: bcrypt.hashSync(password, 10) }));
    return this.issue(user);
  }

  async login(email: string, password: string) {
    const user = await this.users.findOne({ where: { email: String(email ?? '').trim().toLowerCase() } });
    if (!user || !bcrypt.compareSync(String(password ?? ''), user.passwordHash))
      throw new UnauthorizedException('Email or password is incorrect');
    return this.issue(user);
  }

  /** Rotating refresh tokens: each refresh revokes the old session and creates a new one. */
  async refresh(refreshToken: string) {
    const [id, secret] = String(refreshToken ?? '').split('.');
    const s = id && secret ? await this.sessions.findOne({ where: { id } }).catch(() => null) : null;
    if (!s || s.revoked || s.expiresAt < new Date() || s.tokenHash !== sha(secret))
      throw new UnauthorizedException('Invalid refresh token');
    s.revoked = true;
    await this.sessions.save(s);
    const user = await this.users.findOne({ where: { id: s.userId } });
    if (!user) throw new UnauthorizedException('User no longer exists');
    return this.issue(user);
  }

  async logout(refreshToken: string) {
    const [id] = String(refreshToken ?? '').split('.');
    if (id) await this.sessions.update({ id }, { revoked: true }).catch(() => undefined);
    return { success: true };
  }

  async me(id: number) {
    const u = await this.users.findOne({ where: { id } });
    if (!u) throw new UnauthorizedException('User not found');
    return { id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt };
  }

  private async issue(user: User) {
    const secret = randomBytes(32).toString('hex');
    const session = await this.sessions.save(this.sessions.create({
      userId: user.id, tokenHash: sha(secret), revoked: false,
      expiresAt: new Date(Date.now() + REFRESH_DAYS * 86400_000),
    }));
    const accessToken = await this.jwt.signAsync({ sub: user.id, name: user.name, email: user.email, role: user.role });
    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      accessToken,
      refreshToken: `${session.id}.${secret}`,
    };
  }
}
