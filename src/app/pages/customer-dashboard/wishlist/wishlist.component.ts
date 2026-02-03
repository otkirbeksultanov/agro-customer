import {Component, OnInit} from '@angular/core';
import {FavoriteService} from "../../../core/services/favorite.service";
import {CustomerService} from "../../../core/services/customer.service";
import {CommonModule, NgForOf, NgIf} from "@angular/common";
import {RouterLink} from "@angular/router";
import {ProductCardComponent} from "../../../shared/components/product-card/product-card.component";
import {CartService} from "../../../core/services/cart.service";
import {AuthService} from "../../../core/services/auth.service";
import {KeycloakService} from "keycloak-angular";

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [
    CommonModule,
    NgForOf,
    NgIf,
    RouterLink,
    ProductCardComponent
  ],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css'
})

export class WishlistComponent implements OnInit{

  customerProfile: any;
  products: any[] = [];
  cartMap: Map<number, number> = new Map();
  authorized: boolean = false;

  constructor(
    private favoriteService: FavoriteService, 
    private customerService: CustomerService,
    private cartService: CartService,
    private authService: AuthService,
    private keycloak: KeycloakService
  ) {
  }

  async ngOnInit() {
    this.authorized = await this.authService.isAuthenticated();

    this.customerService.profile$.subscribe({
      next: (profile) => {
        this.customerProfile = profile;
      },
      error: (err) => {
        console.error('Ошибка при загрузке профиля', err);
      }
    });
    this.customerService.getProfile().subscribe();

    if (this.authorized) {
      this.cartService.cart$.subscribe(cart => {
        const newMap = new Map<number, number>();
        if (cart && cart.items) {
          cart.items.forEach((item: any) => {
            newMap.set(item.productId, item.quantity);
          });
        }
        this.cartMap = newMap;
      });
      this.cartService.refreshCart();
    }

    this.loadWishlist();
  }

  loadWishlist() {
    this.favoriteService.getFavorites().subscribe({
      next: (data) => {
        this.products = data;
      },
      error: err => {
        console.error(err);
      }
    })
  }

  onToggleFavorite(productId: number): void {
    this.favoriteService.toggleFavorite(productId).subscribe({
      next: () => {
        this.loadWishlist();
      },
      error: (err) => console.error(err)
    });
  }

  addToCartFromCard(product: any): void {
    if (!this.authorized) {
      this.keycloak.login();
      return;
    }

    this.cartService.addProductToCart(product.id, 1).subscribe({
      next: () => {
        // Global observable will update cartMap
      },
      error: (err) => console.error(err)
    });
  }

  onQuantityChangeFromCard(event: {productId: number, quantity: number}): void {
    if (event.quantity <= 0) {
      this.cartService.removeItem(event.productId).subscribe({
        next: () => {
          // Global observable will update cartMap
        },
        error: (err) => console.error(err)
      });
    } else {
      this.cartService.updateQuantity(event.productId, event.quantity).subscribe({
        next: () => {
          // Global observable will update cartMap
        },
        error: (err) => console.error(err)
      });
    }
  }
}
