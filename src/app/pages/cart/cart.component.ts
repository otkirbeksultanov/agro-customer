import {Component, OnInit, ViewChild} from '@angular/core';
import {RouterLink} from "@angular/router";
import {AuthService} from "../../core/services/auth.service";
import {CartService} from "../../core/services/cart.service";
import {CommonModule} from "@angular/common";
import {OrderService} from "../../core/services/order.service";
import {ModalComponent} from "../../shared/modal/modal.component";
import {PageBreadcrumbComponent} from "../../shared/components/page-breadcrumb/page-breadcrumb.component";

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule,
    ModalComponent,
    PageBreadcrumbComponent
  ],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit {

  @ViewChild('stockWarningModal') stockWarningModal!: ModalComponent;

  cart: any;
  cartCount: any;
  showOutOfStockWarning = false;

  constructor(
      public authService: AuthService,
      public orderService: OrderService,
      public cartService: CartService) {
  }

  ngOnInit() {
    this.loadUserCart();
    this.getCartCount();
  }

  openModal() {
    this.stockWarningModal.open();
  }

  loadUserCart() {
    this.cartService.getMyCart().subscribe({
      next: (res) => {
        this.cart = res;
        if (this.cart?.hasOutOfStock) {
          this.openModal();
        }
      },
      error: (err) => console.error(err)
    });
  }

  closeWarning() {
    this.showOutOfStockWarning = false;
  }

  getCartCount() {
    this.cartService.countUserCart().subscribe({
      next: (res) => {
        this.cartCount = res;
      },
      error: (err) => {
        console.error(err);
      }
    })
  }

  changeQuantity(item: any, delta: number) {
    const newQuantity = item.quantity + delta;

    if (newQuantity <= 0) {
      this.removeItemFromCart(item.id);
      return;
    }

    this.cartService.updateQuantity(item.productId, newQuantity).subscribe({
      next: () => {
        this.loadUserCart();
        this.cartService.refreshCartCount();
        this.cartService.refreshCart();
      },
      error: (err) => console.error('Ошибка при обновлении количества', err)
    });
  }


  removeItemFromCart(id: number) {
    this.cartService.removeItem(id).subscribe({
      next: () => {
        this.getCartCount();
        this.loadUserCart();
        this.cartService.refreshCartCount();
        this.cartService.refreshCart();
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  // checkout() {
  //   this.authService.isAuthenticated().then(isAuth => {
  //     if (!isAuth) {
  //       this.authService.login();
  //       return;
  //     }
  //
  //     this.orderService.createOrder().subscribe({
  //       next: (res) => {
  //         alert('Заказ успешно оформлен!');
  //         this.cartService.refreshCartCount();
  //         this.cartService.refreshCart();
  //         this.loadUserCart();
  //         this.getCartCount();
  //       },
  //       error: (err) => {
  //         console.error('Ошибка при оформлении заказа:', err);
  //       }
  //     });
  //   });
  // }
}
