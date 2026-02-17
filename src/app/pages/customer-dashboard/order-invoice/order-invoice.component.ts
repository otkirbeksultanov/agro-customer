import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from "@angular/router";
import { OrderService } from "../../../core/services/order.service";
import { CommonModule } from "@angular/common";
import { OrderStatusPipe } from "../../../shared/pipe/order-status.pipe";

interface StatusStep {
  status: string;
  label: string;
  icon: string;
  date?: string;
}

@Component({
  selector: 'app-order-invoice',
  imports: [
    RouterLink,
    CommonModule,
    OrderStatusPipe
  ],
  templateUrl: './order-invoice.component.html',
  styleUrl: './order-invoice.component.css'
})
export class OrderInvoiceComponent implements OnInit {
  order: any = null;
  loading = true;
  orderId: number = 0;

  statusSteps: StatusStep[] = [
    { status: 'CREATED', label: 'Заказ создан', icon: 'receipt' },
    { status: 'PROCESSING', label: 'В обработке', icon: 'settings' },
    { status: 'WAITING_FOR_HARVEST', label: 'Ожидает урожая', icon: 'eco' },
    { status: 'SHIPPED', label: 'Отправлен', icon: 'flight_takeoff' },
    { status: 'IN_SORTING_CENTER', label: 'На сортировке', icon: 'warehouse' },
    { status: 'IN_TRANSIT', label: 'В пути', icon: 'truck' },
    { status: 'DELIVERED', label: 'Доставлен', icon: 'check' },
    { status: 'COMPLETED', label: 'Завершён', icon: 'verified' }
  ];

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.orderId = +params['id'];
      this.loadOrder();
    });
  }

  loadOrder(): void {
    this.loading = true;
    this.orderService.getOrderById(this.orderId).subscribe({
      next: (res: any) => {
        this.order = res;
        this.loading = false;

        // Adjust status steps based on order type
        const isPreorder = this.order.subOrders?.[0]?.items?.[0]?.isPreorder || this.order.listingType === 'PREORDER';

        if (isPreorder) {
          // For preorder, WAITING_FOR_HARVEST comes first
          this.statusSteps = [
            { status: 'WAITING_FOR_HARVEST', label: 'Ожидает урожая', icon: 'eco' },
            { status: 'CREATED', label: 'Заказ создан', icon: 'receipt' },
            { status: 'PROCESSING', label: 'В обработке', icon: 'settings' },
            { status: 'SHIPPED', label: 'Отправлен', icon: 'flight_takeoff' },
            { status: 'IN_SORTING_CENTER', label: 'На сортировке', icon: 'warehouse' },
            { status: 'IN_TRANSIT', label: 'В пути', icon: 'truck' },
            { status: 'DELIVERED', label: 'Доставлен', icon: 'check' },
            { status: 'COMPLETED', label: 'Завершён', icon: 'verified' }
          ];
        } else {
          // For regular orders, no WAITING_FOR_HARVEST
          this.statusSteps = [
            { status: 'CREATED', label: 'Заказ создан', icon: 'receipt' },
            { status: 'PROCESSING', label: 'В обработке', icon: 'settings' },
            { status: 'SHIPPED', label: 'Отправлен', icon: 'flight_takeoff' },
            { status: 'IN_SORTING_CENTER', label: 'На сортировке', icon: 'warehouse' },
            { status: 'IN_TRANSIT', label: 'В пути', icon: 'truck' },
            { status: 'DELIVERED', label: 'Доставлен', icon: 'check' },
            { status: 'COMPLETED', label: 'Завершён', icon: 'verified' }
          ];
        }
      },
      error: (err) => {
        console.error('Error loading order:', err);
        this.loading = false;
      }
    });
  }

  getStatusIndex(status: string): number {
    return this.statusSteps.findIndex(s => s.status === status);
  }

  getCurrentStatusIndex(): number {
    if (!this.order) return -1;
    const status = this.order.status;
    if (status === 'CANCELLED') return -1;
    return this.getStatusIndex(status);
  }

  isStepCompleted(stepIndex: number): boolean {
    return stepIndex <= this.getCurrentStatusIndex();
  }

  isStepCurrent(stepIndex: number): boolean {
    return stepIndex === this.getCurrentStatusIndex();
  }

  getPaymentMethod(method: string): string {
    const methods: Record<string, string> = {
      'KASPI': 'Kaspi',
      'CARD': 'Карта',
      'CASH': 'Наличные',
      'CASH_ON_DELIVERY': 'Оплата при получении',
      'ONLINE': 'Онлайн оплата'
    };
    return methods[method?.toUpperCase()] || method || 'Не указан';
  }

  getPaymentStatus(status: string): { text: string, class: string } {
    const statuses: Record<string, { text: string, class: string }> = {
      'PAID': { text: 'Оплачено', class: 'success' },
      'PENDING': { text: 'Ожидает оплаты', class: 'warning' },
      'ESCROWED': { text: 'Средства заблокированы', class: 'info' },
      'RELEASED_TO_FARMER': { text: 'Средства выплачены продавцу', class: 'success' },
      'REFUNDED': { text: 'Возврат средств', class: 'warning' },
      'FAILED': { text: 'Ошибка оплаты', class: 'error' },
      'CANCELLED': { text: 'Отменено', class: 'error' }
    };
    return statuses[status] || { text: status, class: '' };
  }

  getDeliveryLabel(type: string): string {
    const map: Record<string, string> = {
      'EXPRESS': 'Экспресс',
      'STANDARD': 'Стандарт',
      'PICKUP': 'Самовывоз',
      'LOCAL': 'Локальная доставка',
      'INTERCITY': 'Междугородняя'
    };
    return map[type?.toUpperCase()] || type;
  }
}
