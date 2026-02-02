import {Component, OnInit} from '@angular/core';
import {RouterLink} from "@angular/router";
import {OrderService} from "../../../core/services/order.service";
import {DatePipe, NgClass, NgForOf, NgIf, DecimalPipe} from "@angular/common";
import {OrderStatusPipe} from "../../../shared/pipe/order-status.pipe";
import {CustomerService} from "../../../core/services/customer.service";

@Component({
  selector: 'app-orders',
  imports: [
    RouterLink,
    NgForOf,
    NgIf,
    DatePipe,
    DecimalPipe,
    OrderStatusPipe,
    NgClass
  ],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent implements OnInit {

  orders: any;
  customerProfile: any;

  constructor(
      private orderService: OrderService,
      private customerService: CustomerService) {
  }

  ngOnInit() {
    this.loadOrders();

    this.customerService.profile$.subscribe({
      next: (profile) => {
        this.customerProfile = profile;
      },
      error: (err) => {
        console.error('Ошибка при загрузке профиля', err);
      }
    });
    this.customerService.getProfile().subscribe();
  }

  loadOrders() {
    this.orderService.getMyOrders().subscribe({
      next: (res) => {
        this.orders = res;
      },
      error: (err) => {
        console.error(err);
      }
    })
  }

  getTotalItems(order: any): number {
    if (!order?.subOrders) return 0;
    return order.subOrders.reduce((total: number, subOrder: any) => {
      return total + (subOrder.items?.length || 0);
    }, 0);
  }

  getPaymentMethod(method: string): string {
    const methods: Record<string, string> = {
      'KASPI': 'Kaspi',
      'CARD': 'Банковская карта',
      'CASH': 'Наличные',
    };
    return methods[method] || method || 'Не указан';
  }
}
