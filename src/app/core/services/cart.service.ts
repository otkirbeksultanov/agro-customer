import { Injectable } from '@angular/core';
import {ApiService} from "./api.service";
import {BehaviorSubject, tap} from "rxjs";


@Injectable({
  providedIn: 'root'
})
export class CartService {

  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();

  private cartSubject = new BehaviorSubject<any>(null);
  cart$ = this.cartSubject.asObservable();

  constructor(private api: ApiService) {
  }

  addProductToCart(productId: number, quantity: number) {
    return this.api.post('cart/add', { productId, quantity }).pipe(
      tap(() => this.refreshCart())
    );
  }

  getMyCart() {
    return this.api.get('cart');
  }

  updateQuantity(productId: number, quantity: number) {
    return this.api.put('cart/update', { productId, quantity }).pipe(
      tap(() => this.refreshCart())
    );
  }

  removeItem(productId: number) {
    return this.api.delete(`cart/remove/${productId}`).pipe(
      tap(() => this.refreshCart())
    );
  }


  clearCart() {
    return this.api.delete('cart/clear');
  }

  isInCart(productId: number) {
    return this.api.get<boolean>(`cart/contains/${productId}`);
  }

  countUserCart() {
    return this.api.get<number>(`cart/count`);
  }

  refreshCart() {
    this.getMyCart().subscribe({
      next: (cart) => this.cartSubject.next(cart),
      error: () => this.cartSubject.next(null)
    });

    this.refreshCartCount();
  }

  refreshCartCount() {
    this.countUserCart().subscribe({
      next: (count) => {
        this.cartCountSubject.next(count);
      },
      error: () => this.cartCountSubject.next(0)
    });
  }

  updateCartCountManually(count: number) {
    this.cartCountSubject.next(count);
  }
}
