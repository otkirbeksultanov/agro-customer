import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductListResponse } from '../../../models/ProductResponse';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css'
})
export class ProductCardComponent {
  @Input() product!: ProductListResponse;
  @Input() isFavorite: boolean = false;
  @Input() cartQuantity: number = 0;

  @Output() addToCart = new EventEmitter<ProductListResponse>();
  @Output() toggleFavorite = new EventEmitter<number>();
  @Output() changeQuantity = new EventEmitter<{ productId: number, quantity: number }>();

  get hasDiscount(): boolean {
    return this.product?.finalPrice !== this.product?.price;
  }

  get isPreorder(): boolean {
    return this.product?.listingType?.code === 'PREORDER';
  }

  get canAddToCart(): boolean {
    return this.product?.stockQuantity > 0;
  }

  get buttonText(): string {
    if (!this.canAddToCart) {
      return this.isPreorder ? 'Бронь закрыта' : 'Нет в наличии';
    }
    return this.isPreorder ? 'Забронировать' : 'В корзину';
  }

  get discountPercent(): number {
    if (!this.hasDiscount) return 0;
    return Math.round(((this.product.price - this.product.finalPrice) / this.product.price) * 100);
  }

  getStars(rating: number): ('full' | 'half' | 'empty')[] {
    const stars: ('full' | 'half' | 'empty')[] = [];
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) {
        stars.push('full');
      } else if (rating >= i - 0.5) {
        stars.push('half');
      } else {
        stars.push('empty');
      }
    }
    return stars;
  }

  onAddToCart(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.addToCart.emit(this.product);
  }

  onIncrease(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.changeQuantity.emit({ productId: this.product.id, quantity: this.cartQuantity + 1 });
  }

  onDecrease(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.changeQuantity.emit({ productId: this.product.id, quantity: this.cartQuantity - 1 });
  }

  onToggleFavorite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.toggleFavorite.emit(this.product.id);
  }
}

