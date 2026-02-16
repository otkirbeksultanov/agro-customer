import { Injectable } from '@angular/core';
import { ApiService } from "./api.service";

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  constructor(private api: ApiService) {
  }

  createOrder(orderRequest: any) {
    return this.api.post(`orders/from-cart`, orderRequest);
  }

  getMyOrders() {
    return this.api.get('orders');
  }

  getOrderById(orderId: number) {
    return this.api.get(`orders/${orderId}`);
  }

  getOrderStats() {
    return this.api.get('orders/stats')
  }

  hasOrdered(productId: number) {
    return this.api.get<boolean>(`orders/has-ordered/${productId}`);
  }

  getDeliveryOptions(addressId: number) {
    return this.api.get<any[]>(`orders/delivery-options?addressId=${addressId}`);
  }
}

