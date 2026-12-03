import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export interface AuthUser { id: number; name: string; email: string; role: string; }
export type AuthedRequest = Request & { user: AuthUser };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const user = await AuthGuard.read(this.jwt, req);
    if (!user) throw new UnauthorizedException('Authentication required');
    req.user = user;
    return true;
  }

  /** Returns the user from a Bearer token, or null (used for optional auth). */
  static async read(jwt: JwtService, req: Request): Promise<AuthUser | null> {
    const h = req.headers.authorization ?? '';
    if (!h.startsWith('Bearer ')) return null;
    try {
      const p = await jwt.verifyAsync<{ sub: number; name: string; email: string; role: string }>(h.slice(7));
      return { id: p.sub, name: p.name, email: p.email, role: p.role };
    } catch { return null; }
  }
}
