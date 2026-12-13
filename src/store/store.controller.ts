import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { AuthGuard, AuthedRequest } from '../auth/auth.guard';
import { StoreService } from './store.service';

@Controller()
export class StoreController {
  constructor(private readonly store: StoreService, private readonly jwt: JwtService) {}

  /* Products */
  @Get('products') products(@Query('category') category?: string) { return this.store.listProducts(category); }
  @Get('categories') categories() { return this.store.categories(); }
  @Get('products/:id') product(@Param('id', ParseIntPipe) id: number) { return this.store.getProduct(id); }

  /* Reviews */
  @Get('reviews') latest(@Query('limit') limit?: string) { return this.store.latestReviews(parseInt(limit ?? '') || 10); }
  @Get('products/:id/reviews') reviews(@Param('id', ParseIntPipe) id: number) { return this.store.productReviews(id); }
  @Post('products/:id/reviews')
  async addReview(@Param('id', ParseIntPipe) id: number, @Req() req: Request, @Body() b: { name?: string; rating?: number; text?: string }) {
    const user = await AuthGuard.read(this.jwt, req); // token optional
    return this.store.addReview(id, user?.id ?? null, user?.name, b);
  }
  @Delete('reviews/:id') @UseGuards(AuthGuard) @HttpCode(204)
  deleteReview(@Param('id', ParseIntPipe) id: number, @Req() req: AuthedRequest) { return this.store.deleteReview(id, req.user.id); }

  /* Cart */
  @Get('cart') @UseGuards(AuthGuard) cart(@Req() req: AuthedRequest) { return this.store.getCart(req.user.id); }
  @Post('cart/items') @UseGuards(AuthGuard)
  add(@Req() req: AuthedRequest, @Body() b: { productId: number; qty?: number }) {
    return this.store.addToCart(req.user.id, Number(b.productId), b.qty === undefined ? 1 : Number(b.qty));
  }
  @Patch('cart/items/:productId') @UseGuards(AuthGuard)
  setQty(@Req() req: AuthedRequest, @Param('productId', ParseIntPipe) pid: number, @Body() b: { qty: number }) {
    return this.store.setQty(req.user.id, pid, Number(b.qty));
  }
  @Delete('cart/items/:productId') @UseGuards(AuthGuard)
  remove(@Req() req: AuthedRequest, @Param('productId', ParseIntPipe) pid: number) { return this.store.removeFromCart(req.user.id, pid); }
  @Delete('cart') @UseGuards(AuthGuard) clear(@Req() req: AuthedRequest) { return this.store.clearCart(req.user.id); }

  /* Orders */
  @Post('orders') @UseGuards(AuthGuard)
  place(@Req() req: AuthedRequest, @Body() b: { address?: string; city?: string; postalCode?: string; payment?: string }) {
    return this.store.placeOrder(req.user.id, b);
  }
  @Get('orders') @UseGuards(AuthGuard) orders(@Req() req: AuthedRequest) { return this.store.myOrders(req.user.id); }
  @Get('orders/:id') @UseGuards(AuthGuard) order(@Req() req: AuthedRequest, @Param('id') id: string) { return this.store.myOrder(req.user.id, id); }
}
