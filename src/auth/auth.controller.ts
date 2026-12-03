import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard, AuthedRequest } from './auth.guard';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('signup') signup(@Body() b: { name: string; email: string; password: string }) {
    return this.auth.signup(b.name, b.email, b.password);
  }
  @Post('login') login(@Body() b: { email: string; password: string }) { return this.auth.login(b.email, b.password); }
  @Post('refresh') refresh(@Body() b: { refreshToken: string }) { return this.auth.refresh(b.refreshToken); }
  @Post('logout') logout(@Body() b: { refreshToken: string }) { return this.auth.logout(b.refreshToken); }
  @Get('me') @UseGuards(AuthGuard) me(@Req() req: AuthedRequest) { return this.auth.me(req.user.id); }
}
