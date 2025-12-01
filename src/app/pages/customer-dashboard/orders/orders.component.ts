import {Component, OnInit} from '@angular/core';
import {RouterLink} from "@angular/router";
import {OrderService} from "../../../core/services/order.service";
import {DatePipe, NgClass, NgForOf} from "@angular/common";
import {OrderStatusPipe} from "../../../shared/pipe/order-status.pipe";
import {CustomerService} from "../../../core/services/customer.service";

@Component({
  selector: 'app-orders',
  imports: [
    RouterLink,
    NgForOf,
    DatePipe,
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
}
