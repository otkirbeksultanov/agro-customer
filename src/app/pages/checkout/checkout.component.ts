import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { CartService } from "../../core/services/cart.service";
import { CustomerService } from "../../core/services/customer.service";
import { PaymentMethod } from "../../models/PaymentMethod";
import { Router } from "@angular/router";
import { CommonModule } from "@angular/common";
import { AddressSelectorComponent } from "../../shared/address-selector/address-selector.component";
import { AddressDto } from "../../models/AddressDto";
import { OrderService } from "../../core/services/order.service";
import { PageBreadcrumbComponent } from "../../shared/components/page-breadcrumb/page-breadcrumb.component";
import { ModalService } from "../../core/services/modal.service";

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    AddressSelectorComponent,
    PageBreadcrumbComponent,
    ReactiveFormsModule
  ],
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {

  selectedCategory: string | null = null;


  paymentCategories = [
    { key: 'CARDS', label: 'Банковские карты', icon: 'assets/images/credit-card.png', description: 'Visa, Mastercard' },
    { key: 'BANKS', label: 'Мобильный банкинг', icon: 'assets/images/bank.png', description: 'Kaspi.kz, Freedom' },
    { key: 'WALLETS', label: 'Электронные кошельки', icon: 'assets/images/ewallet.png', description: 'Apple Pay, Google Pay' },
    { key: 'CASH', label: 'При получении', icon: 'assets/images/cash.png', description: 'Наличными курьеру' }
  ];

  paymentMethods = {
    BANKS: [
      { key: 'KASPI', label: 'Kaspi.kz', icon: 'assets/images/kaspi.png', description: 'Оплата через приложение Kaspi' },
      { key: 'FREEDOM', label: 'Freedom Bank', icon: 'assets/images/freedom.png', description: 'Оплата через Freedom Pay' },
    ],
    CARDS: [
      { key: 'CREDIT_CARD', label: 'Банковская карта', icon: 'assets/images/credit-card.png', description: 'Visa, Mastercard, Maestro' },
    ],
    WALLETS: [
      { key: 'APPLE_PAY', label: 'Apple Pay', icon: 'assets/images/apple-pay.png', description: 'Быстрая оплата iPhone' },
      { key: 'GOOGLE_PAY', label: 'Google Pay', icon: 'assets/images/google-pay.png', description: 'Оплата через Google Wallet' },
    ],
    CASH: [
      { key: 'CASH_ON_DELIVERY', label: 'Наличными при получении', icon: 'assets/images/cash.png', description: 'Оплата курьеру при доставке' },
    ],
  };

  cart: any;
  customerProfile: any;
  checkoutForm!: FormGroup;

  card = {
    number: '',
    expiry: '',
    cvv: '',
    name: '',
    invalid: false
  };

  selectedAddress: any;

  // Delivery options
  deliveryInfoByFarmer: any[] = [];
  selectedDeliveryByFarmer: { [farmerId: number]: string } = {};
  loadingDelivery = false;
  totalDeliveryPrice = 0;
  isSubmitting = false;
  isPaying = false;
  paymentStatus = 'Инициализация оплаты...';

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private customerService: CustomerService,
    private fb: FormBuilder,
    private router: Router,
    private modalService: ModalService
  ) { }

  ngOnInit(): void {
    this.checkoutForm = this.fb.group({
      addressId: ['', Validators.required],
      comment: [''],
      paymentMethod: [PaymentMethod.CASH_ON_DELIVERY, Validators.required]
    });

    this.loadInitial();
  }

  loadInitial() {
    this.customerService.getProfile().subscribe(res => {
      this.customerProfile = res;
    });

    this.cartService.getMyCart().subscribe(res => {
      this.cart = res;
    });
  }

  onAddressChosen(addr: AddressDto) {
    this.selectedAddress = addr;
    this.checkoutForm.patchValue({
      addressId: addr.id
    });

    // Fetch delivery options when address changes
    this.fetchDeliveryOptions(addr.id);
  }

  fetchDeliveryOptions(addressId: number) {
    this.loadingDelivery = true;
    this.deliveryInfoByFarmer = [];
    this.selectedDeliveryByFarmer = {};
    this.totalDeliveryPrice = 0;

    this.orderService.getDeliveryOptions(addressId).subscribe({
      next: (info) => {
        this.deliveryInfoByFarmer = info;
        this.loadingDelivery = false;

        // Show perishable warnings
        for (const farmerInfo of info) {
          if (farmerInfo.perishableWarnings && farmerInfo.perishableWarnings.length > 0) {
            for (const warning of farmerInfo.perishableWarnings) {
              this.modalService.showError(warning, 'Ограничение доставки');
            }
          }
          // Auto-select first available delivery option
          const availableOption = farmerInfo.deliveryOptions?.find((opt: any) => opt.available);
          if (availableOption) {
            this.selectedDeliveryByFarmer[farmerInfo.farmerId] = availableOption.type;
          }
        }
        this.recalcDeliveryTotal();
      },
      error: (err) => {
        console.error('Error fetching delivery options', err);
        this.loadingDelivery = false;
      }
    });
  }

  selectDeliveryForFarmer(farmerId: number, deliveryType: string) {
    this.selectedDeliveryByFarmer[farmerId] = deliveryType;
    this.recalcDeliveryTotal();
  }

  recalcDeliveryTotal() {
    this.totalDeliveryPrice = 0;
    for (const info of this.deliveryInfoByFarmer) {
      const selectedType = this.selectedDeliveryByFarmer[info.farmerId];
      if (selectedType) {
        const option = info.deliveryOptions?.find((opt: any) => opt.type === selectedType);
        if (option) {
          this.totalDeliveryPrice += option.price || 0;
        }
      }
    }
  }

  getSelectedDeliveryPrice(farmerId: number): number {
    const info = this.deliveryInfoByFarmer.find((i: any) => i.farmerId === farmerId);
    if (!info) return 0;
    const selectedType = this.selectedDeliveryByFarmer[farmerId];
    const option = info.deliveryOptions?.find((opt: any) => opt.type === selectedType);
    return option?.price || 0;
  }

  selectCategory(categoryKey: string) {
    this.selectedCategory = categoryKey;
    const methods = this.getMethodsByCategory(categoryKey);

    if (methods.length === 1) {
      this.selectPayment(methods[0].key);
    } else {
      // If there are multiple methods, clear selection or pick none until user clicks one
      this.checkoutForm.patchValue({ paymentMethod: '' });
    }
  }

  getMethodsByCategory(categoryKey: string) {
    return this.paymentMethods[categoryKey as keyof typeof this.paymentMethods] || [];
  }

  selectPayment(methodKey: string) {
    this.checkoutForm.patchValue({ paymentMethod: methodKey });
  }

  formatCardNumber(event: any) {
    let el = event.target;
    let pos = el.selectionStart;

    let num = this.card.number.replace(/\D/g, '').substring(0, 16);

    let parts: string[] = [];
    for (let i = 0; i < num.length; i += 4) {
      parts.push(num.substring(i, i + 4));
    }

    this.card.number = parts.join(' ');

    let diff = this.card.number.length - num.length;
    el.selectionStart = el.selectionEnd = pos + diff;
  }

  formatExpiry(event: any) {
    let el = event.target;
    let pos = el.selectionStart;

    let val = this.card.expiry.replace(/\D/g, '').substring(0, 4);

    if (val.length > 2) {
      this.card.expiry = val.substring(0, 2) + '/' + val.substring(2);
    } else {
      this.card.expiry = val;
    }

    if (val.length === 3 && pos === 2) pos++;
    el.selectionStart = el.selectionEnd = pos;
  }

  validateCardNumber(cardNumber: string): boolean {
    const num = cardNumber.replace(/\s/g, '');

    const visa = /^4\d{15}$/.test(num);
    const mc = /^(5[1-5]\d{14}|2(2[2-9]\d{12}|[3-6]\d{13}|7[01]\d{12}|720\d{12}))$/.test(num);

    if (!visa && !mc) return false;

    let sum = 0;
    let doubleDigit = false;
    for (let i = num.length - 1; i >= 0; i--) {
      let digit = parseInt(num[i], 10);
      if (doubleDigit) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      doubleDigit = !doubleDigit;
    }
    return sum % 10 === 0;
  }

  validateCardInline() {
    const digitsOnly = this.card.number.replace(/\D/g, '');
    if (digitsOnly.length === 16) {
      this.card.invalid = !this.validateCardNumber(digitsOnly);
    } else {
      this.card.invalid = false;
    }
  }

  allowOnlyDigits(event: KeyboardEvent) {
    const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'];
    if (allowedKeys.includes(event.key)) return;
    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  get hasPerishableWarnings(): boolean {
    return this.deliveryInfoByFarmer.some((info: any) =>
      info.perishableWarnings && info.perishableWarnings.length > 0);
  }

  submitOrder() {
    if (this.checkoutForm.invalid) {
      this.modalService.showWarning('Выберите адрес и способ оплаты', 'Внимание');
      return;
    }

    if (!this.selectedAddress) {
      this.modalService.showWarning('Выберите адрес доставки', 'Внимание');
      return;
    }

    // Check if all farmers have delivery selected
    for (const info of this.deliveryInfoByFarmer) {
      if (!this.selectedDeliveryByFarmer[info.farmerId]) {
        this.modalService.showWarning(
          `Выберите способ доставки для фермера "${info.farmerName}"`,
          'Внимание'
        );
        return;
      }

      // Check perishable warnings
      if (info.perishableWarnings && info.perishableWarnings.length > 0) {
        this.modalService.showError(info.perishableWarnings[0], 'Ошибка доставки');
        return;
      }
    }

    const payload = {
      addressId: this.checkoutForm.value.addressId,
      comment: this.checkoutForm.value.comment,
      paymentMethod: this.checkoutForm.value.paymentMethod,
      deliverySelections: this.selectedDeliveryByFarmer
    };

    console.log('Final Payload before payment simulation:', payload);

    if (this.checkoutForm.value.paymentMethod !== 'CASH_ON_DELIVERY') {
      this.simulatePayment(payload);
    } else {
      this.proceedToCreateOrder(payload);
    }
  }

  simulatePayment(payload: any) {
    this.isPaying = true;
    this.isSubmitting = true;
    this.paymentStatus = 'Подключение к платежному шлюзу...';

    setTimeout(() => {
      this.paymentStatus = 'Авторизация транзакции...';
      setTimeout(() => {
        this.paymentStatus = 'Проверка безопасности 3D Secure...';
        setTimeout(() => {
          this.paymentStatus = 'Платеж успешно подтвержден!';
          setTimeout(() => {
            this.isPaying = false;
            this.proceedToCreateOrder(payload);
          }, 1000);
        }, 1500);
      }, 1500);
    }, 1500);
  }

  proceedToCreateOrder(payload: any) {
    this.isSubmitting = true;
    console.log('Sending order payload:', payload);

    this.orderService.createOrder(payload).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        console.log('Заказ создан', res);

        this.modalService.show({
          message: 'Ваш заказ успешно принят!',
          title: 'Заказ оформлен',
          type: 'success',
          confirmLabel: 'Перейти к заказам',
          onConfirm: () => {
            this.router.navigate(['/profile/orders']);
          }
        });

        this.cartService.refreshCartCount();
        this.cartService.refreshCart();
      },
      error: (err) => {
        this.isSubmitting = false;
        console.error(err);
        this.modalService.showError('Не удалось создать заказ. Попробуйте позже.', 'Ошибка');
      }
    });
  }
}

