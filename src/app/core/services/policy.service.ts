import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import {OrderService} from "./order.service";
import {firstValueFrom} from "rxjs";
import {ProductService} from "./product.service";

@Injectable({ providedIn: 'root' })
export class PolicyService {
  private authenticated = false;

  constructor(
      private authService: AuthService,
      private productService: ProductService,
      private orderService: OrderService) {
    this.init();
  }

  private async init() {
    this.authenticated = await this.authService.isAuthenticated();
  }

  async can(policy: string, context?: any): Promise<boolean> {
    console.log('context', policy, context)
    this.authenticated = await this.authService.isAuthenticated();

    switch (policy) {
      case 'review.create':
        return this.canCreateReview(context);

      default:
        return false;
    }
  }

  private async canCreateReview(product: any) {
    if (!this.authenticated) return false;

    const ordered = await this.hasOrdered(product.id);
    if (!ordered) return false;

    const rated = await this.hasRated(product.id);
    return !rated;
  }

  private async hasOrdered(productId: number): Promise<boolean> {
    return await firstValueFrom(this.orderService.hasOrdered(productId));
  }

  private async hasRated(productId: number): Promise<boolean> {
    return await firstValueFrom(this.productService.hasRated(productId));
  }
}
