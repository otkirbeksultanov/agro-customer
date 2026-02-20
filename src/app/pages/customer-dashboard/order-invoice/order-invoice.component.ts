import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from "@angular/router";
import { OrderService } from "../../../core/services/order.service";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { OrderStatusPipe } from "../../../shared/pipe/order-status.pipe";
import { ReturnService } from "../../../core/services/return.service";

interface StatusStep {
  status: string;
  label: string;
  icon: string;
  date?: string;
}

@Component({
  selector: 'app-order-invoice',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule,
    FormsModule,
    OrderStatusPipe
  ],
  templateUrl: './order-invoice.component.html',
  styleUrl: './order-invoice.component.css'
})
export class OrderInvoiceComponent implements OnInit {
  order: any = null;
  loading = true;
  orderId: number = 0;
  returnRequest: any = null;

  showReturnModal = false;
  submittingReturn = false;
  returnForm = {
    reasonType: '',
    description: '',
    files: [] as File[]
  };

  reasons = [
    { value: 'DAMAGED', label: 'Товар поврежден' },
    { value: 'NOT_AS_DESCRIBED', label: 'Не соответствует описанию' },
    { value: 'CHANGED_MIND', label: 'Передумал' },
    { value: 'LATE_DELIVERY', label: 'Задержка доставки' },
    { value: 'OTHER', label: 'Другое' }
  ];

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
    private orderService: OrderService,
    private returnService: ReturnService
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
        this.loadReturnRequest();

        // Adjust status steps based on delivery type and pre-order
        const isPreorder = this.order.subOrders?.[0]?.items?.[0]?.isPreorder || this.order.listingType === 'PREORDER';
        const deliveryType = this.order.deliveryType || this.order.subOrders?.[0]?.deliveryType;
        const isHub = deliveryType === 'EXPRESS' || deliveryType === 'INTERCITY' || this.order.subOrders?.[0]?.isHubDelivery;
        const isPickup = deliveryType === 'PICKUP';
        const isLocal = deliveryType === 'LOCAL';

        let steps: StatusStep[] = [];

        // 1. Initial status
        if (isPreorder) {
          steps.push({ status: 'WAITING_FOR_HARVEST', label: 'Ожидает урожая', icon: 'eco' });
        }
        steps.push({ status: 'CREATED', label: 'Создан', icon: 'receipt' });
        steps.push({ status: 'PROCESSING', label: 'В обработке', icon: 'settings' });

        // 2. Delivery path
        if (isHub) {
          steps.push({ status: 'SHIPPED', label: 'Отправлен', icon: 'flight_takeoff' });
          steps.push({ status: 'IN_SORTING_CENTER', label: 'В сорт. центре', icon: 'warehouse' });
          steps.push({ status: 'IN_TRANSIT', label: 'В пути', icon: 'truck' });
        } else if (isLocal) {
          steps.push({ status: 'IN_TRANSIT', label: 'В пути', icon: 'truck' });
        } else if (isPickup) {
          steps.push({ status: 'READY_FOR_PICKUP', label: 'Готов к выдаче', icon: 'storefront' });
        }

        // 3. Final steps
        steps.push({ status: 'DELIVERED', label: 'Доставлен', icon: 'check' });
        steps.push({ status: 'COMPLETED', label: 'Завершён', icon: 'verified' });

        this.statusSteps = steps;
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

  loadReturnRequest(): void {
    this.returnService.getMyReturnRequests().subscribe((requests: any) => {
      if (Array.isArray(requests)) {
        this.returnRequest = requests.find((r: any) => r.order?.id === this.orderId);
      }
    });
  }

  openReturnModal(): void {
    this.showReturnModal = true;
  }

  closeReturnModal(): void {
    this.showReturnModal = false;
    this.returnForm = { reasonType: '', description: '', files: [] };
  }

  onFileChange(event: any): void {
    if (event.target.files && event.target.files.length > 0) {
      this.returnForm.files = Array.from(event.target.files);
    }
  }

  submitReturn(): void {
    if (!this.returnForm.reasonType) return;

    this.submittingReturn = true;
    this.returnService.createReturnRequest(
      this.orderId,
      this.returnForm.reasonType,
      this.returnForm.description,
      this.returnForm.files
    ).subscribe({
      next: (res) => {
        this.returnRequest = res;
        this.submittingReturn = false;
        this.closeReturnModal();
      },
      error: (err) => {
        console.error('Error submitting return:', err);
        this.submittingReturn = false;
      }
    });
  }

  getReturnStatus(status: string): { text: string, class: string } {
    const statuses: Record<string, { text: string, class: string }> = {
      'PENDING': { text: 'На рассмотрении', class: 'info' },
      'APPROVED': { text: 'Одобрено', class: 'success' },
      'REJECTED': { text: 'Отклонено', class: 'error' },
      'COMPLETED': { text: 'Завершено', class: 'success' }
    };
    return statuses[status] || { text: status, class: '' };
  }

  getReturnReasonLabel(reason: string): string {
    return this.reasons.find(r => r.value === reason)?.label || reason;
  }

  canCancelOrReturn(): boolean {
    if (!this.order || this.returnRequest) return false;
    const status = this.order.status;
    // Can cancel if CREATED or PROCESSING
    // Can return if SHIPPED, DELIVERED, COMPLETED
    return ['CREATED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'IN_SORTING_CENTER', 'IN_TRANSIT', 'WAITING_FOR_HARVEST'].includes(status);
  }

  getReturnButtonLabel(): string {
    if (!this.order) return 'Запрос на возврат';
    const status = this.order.status;
    if (['CREATED', 'PROCESSING', 'WAITING_FOR_HARVEST'].includes(status)) {
      return 'Отменить заказ';
    }
    return 'Запросить возврат';
  }
}
