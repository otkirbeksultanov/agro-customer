import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from "@angular/router";
import { ProductService } from "../../../core/services/product.service";
import { CommonModule } from "@angular/common";
import { ProductDetail } from "../../../models/ProductDetail";
import { FormsModule } from "@angular/forms";
import { UnitType } from "../../../models/UnitType";
import { ProductRating } from "../../../models/ProductRating";
import { firstValueFrom } from "rxjs";
import { ReviewService } from "../../../core/services/review.service";
import { FavoriteService } from "../../../core/services/favorite.service";
import { CanDirective } from "../../../shared/directive/can.directive";
import { PolicyService } from "../../../core/services/policy.service";
import { TimeAgoPipe } from "../../../shared/time-ago/time-ago.pipe";
import { AuthService } from "../../../core/services/auth.service";
import { CartService } from "../../../core/services/cart.service";
import { KeycloakService } from "keycloak-angular";
import { PageBreadcrumbComponent } from "../../../shared/components/page-breadcrumb/page-breadcrumb.component";
import { ModalService } from "../../../core/services/modal.service";
import { LoadingSpinnerComponent } from "../../../shared/components/loading-spinner/loading-spinner.component";

@Component({
  selector: 'app-details',
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    CanDirective,
    TimeAgoPipe,
    PageBreadcrumbComponent,
    LoadingSpinnerComponent
  ],
  templateUrl: './details.component.html',
  styleUrl: './details.component.css'
})

export class DetailsComponent implements OnInit, OnDestroy {

  authorized: any;
  alreadyInCart: any;
  isLoading: boolean = true;

  product: ProductDetail = {} as ProductDetail;
  productRatings: ProductRating[] = [];
  totalPages = 0;
  totalElements = 0;
  page = 0;
  size = 5;
  allCharacteristics: { name: string; value: string; unit?: string }[] = [];

  totalPrice = 0;
  quantity = 1;
  isFavorite: boolean = false;
  canLeaveReview: boolean = false;

  selectedFiles: File[] = [];
  reviewText: string = '';
  rating: number = 0;

  selectedImage = '';
  reviewImage: string | null = null;
  selectedIndex = 0;
  private autoSlideInterval: any;

  get isPublished(): boolean {
    return this.product?.status === 'PUBLISHED';
  }

  get isPreorder(): boolean {
    return this.product?.listingType?.code === 'PREORDER';
  }

  get availabilityText(): string {
    if (this.product.stockQuantity <= 0) {
      return this.isPreorder ? 'Бронь закрыта' : 'Нет в наличии';
    }
    return this.isPreorder ? 'Забронировать' : 'В корзину';
  }

  get canAddToCart(): boolean {
    return this.product.stockQuantity > 0;
  }

  loadProductBySlug(slug: string) {
    return this.productService.getProductBySlug(slug);
  }

  statusLabels: Record<string, string> = {
    'DRAFT': 'В разработке',
    'ARCHIVED': 'Товар закончился',
    'BLOCKED': 'Временно недоступен',
    'PUBLISHED': 'Опубликован'
  };

  get getStatusLabel(): string {
    return this.statusLabels[this.product?.status] || this.product?.status;
  }

  unitLabels: Record<UnitType, string> = {
    [UnitType.PCS]: 'шт',
    [UnitType.KG]: 'кг',
    [UnitType.TON]: 'тонн',
    [UnitType.LITER]: 'литр',
    [UnitType.BOX]: 'коробка',
    [UnitType.PACK]: 'упаковка'
  };

  showFarmerModal = false;
  isModalLoading = false;

  farmerStatusLabels: Record<string, string> = {
    'PENDING': 'На проверке',
    'APPROVED': 'Верифицирован',
    'REJECTED': 'Отклонен'
  };

  get getFarmerStatusLabel(): string {
    return this.farmerStatusLabels[this.product?.productFarmer?.verificationStatus] || 'Неизвестно';
  }

  get getFarmerStatusClass(): string {
    const status = this.product?.productFarmer?.verificationStatus;
    if (status === 'APPROVED') return 'status-verified';
    if (status === 'REJECTED') return 'status-rejected';
    return 'status-pending';
  }

  openFarmerModal() {
    this.showFarmerModal = true;
    this.isModalLoading = true;
    document.body.style.overflow = 'hidden';

    // Simulate loading time for gallery and info
    setTimeout(() => {
      this.isModalLoading = false;
    }, 800);
  }

  closeFarmerModal() {
    this.showFarmerModal = false;
    document.body.style.overflow = 'auto';
  }

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private reviewService: ReviewService,
    private favoriteService: FavoriteService,
    private cd: ChangeDetectorRef,
    private policyService: PolicyService,
    private authService: AuthService,
    private cartService: CartService,
    private keycloak: KeycloakService,
    private modalService: ModalService
  ) { }

  async ngOnInit() {
    this.isLoading = true;
    this.authorized = await this.authService.isAuthenticated();

    const slug = this.route.snapshot.paramMap.get('slug');
    if (!slug) return;

    try {
      const data = await firstValueFrom(this.productService.getProductBySlug(slug));

      this.product = {
        ...data,
        unit: data.unit as UnitType
      };

      const attributesArray = (data.attributes || []).map(attr => ({
        name: attr.name,
        value: String(attr.value),
        unit: attr.unit ?? null
      }));

      let additionalInfoArray: { name: string; value: string }[] = [];
      if (data.additionalInfo) {
        try {
          const addInfo = typeof data.additionalInfo === 'string'
            ? JSON.parse(data.additionalInfo)
            : data.additionalInfo;

          if (Array.isArray(addInfo)) {
            additionalInfoArray = addInfo.map((item: any) => ({
              name: item.key || item.name,
              value: String(item.value)
            }));
          } else if (typeof addInfo === 'object' && addInfo !== null) {
            additionalInfoArray = Object.entries(addInfo).map(
              ([key, value]) => ({ name: key, value: String(value) })
            );
          }
        } catch (e) {
          console.error('Failed to parse additionalInfo', e);
        }
      }

      this.allCharacteristics = [
        ...(data.productType ? [{ name: 'Тип продукта', value: data.productType.name }] : []),
        ...(data.listingType ? [{ name: 'Тип листинга', value: data.listingType.name }] : []),
        ...attributesArray,
        ...additionalInfoArray
      ];

      if (this.product.images?.length) {
        this.selectedImage = this.product.images[0].url;
        this.startAutoSlide();
      }

      // Initialize quantity to minOrderQuantity
      this.quantity = this.product.minOrderQuantity || 1;

      this.calculateTotal();
      this.loadRatings();

      if (this.authorized) {
        this.checkIfFavorite();

        this.alreadyInCart = await firstValueFrom(this.cartService.isInCart(this.product.id));

        this.canLeaveReview = await this.policyService.can('review.create', this.product);
      }

      this.isLoading = false;
    } catch (err) {
      console.error('Ошибка загрузки продукта:', err);
      this.isLoading = false;
    }
  }

  openImageModal(image: string) {
    this.reviewImage = image;
    document.body.style.overflow = 'hidden';
  }

  closeImageModal() {
    this.reviewImage = null;
    document.body.style.overflow = '';
  }

  checkIfFavorite(): void {
    this.favoriteService.isFavorite(this.product.id)
      .subscribe({
        next: (result) => this.isFavorite = result,
        error: (err) => console.error(err)
      });
  }

  toggleFavorite(event: Event): void {
    event.preventDefault();

    if (this.authorized) {
      this.favoriteService.toggleFavorite(this.product.id)
        .subscribe({
          next: (res: any) => {
            this.isFavorite = res.isFavorite;
          },
          error: (err) => console.error(err)
        });
    } else {
      this.authService.login();
    }
  }

  selectImage(index: number): void {
    this.selectedIndex = index;
    this.selectedImage = this.product.images[index].url;
    this.restartAutoSlide();
  }

  startAutoSlide(): void {
    this.autoSlideInterval = setInterval(() => {
      if (!this.product.images || this.product.images.length === 0) return;

      this.selectedIndex = (this.selectedIndex + 1) % this.product.images.length;
      this.selectedImage = this.product.images[this.selectedIndex].url;
    }, 3000);
  }

  restartAutoSlide(): void {
    clearInterval(this.autoSlideInterval);
    this.startAutoSlide();
  }

  ngOnDestroy(): void {
    clearInterval(this.autoSlideInterval);
  }

  increase() {
    if (this.quantity < this.product.stockQuantity) {
      this.quantity++;
    } else {
      this.modalService.showInfo(`❗ Нельзя заказать больше, чем ${this.product.stockQuantity} ${this.unitLabels[this.product.unit]}.`, 'Внимание');
    }
    this.calculateTotal();
  }

  decrease() {
    const min = this.product.minOrderQuantity || 1;
    if (this.quantity > min) {
      this.quantity--;
    } else {
      this.modalService.showInfo(`❗ Минимальный заказ для этого товара: ${min} ${this.unitLabels[this.product.unit]}.`, 'Внимание');
    }
    this.calculateTotal();
  }

  onQuantityChange(value: number) {
    // Allow typing, only cap the max immediately to prevent overflow
    if (value > this.product.stockQuantity) {
      this.quantity = this.product.stockQuantity;
      this.modalService.showInfo(`❗ Максимум ${this.product.stockQuantity} ${this.unitLabels[this.product.unit]}.`, 'Внимание');
    } else {
      this.quantity = value;
    }

    this.calculateTotal();
  }

  validateQuantity() {
    const min = this.product.minOrderQuantity || 1;

    if (!this.quantity || this.quantity < min) {
      this.quantity = min;
      this.modalService.showInfo(`❗ Минимальный заказ для этого товара: ${min} ${this.unitLabels[this.product.unit]}.`, 'Внимание');
    } else if (this.quantity > this.product.stockQuantity) {
      this.quantity = this.product.stockQuantity;
    }

    this.calculateTotal();
  }

  calculateTotal() {
    const price = this.product.finalPrice && this.product.finalPrice !== this.product.price
      ? this.product.finalPrice
      : this.product.price;

    this.totalPrice = price * this.quantity;
  }

  addToCart() {
    this.validateQuantity();

    if (!this.authorized) {
      this.keycloak.login();
      return;
    }

    if (!this.isPublished) {
      this.modalService.showError('Этот товар в данный момент недоступен для покупки');
      return;
    }

    if (this.alreadyInCart) {
      console.log('Товар уже в корзине');
      return;
    }

    this.cartService.addProductToCart(this.product.id, this.quantity).subscribe({
      next: (response) => {
        console.log('Добавлено в корзину:', response);
        this.alreadyInCart = true;
        this.cartService.refreshCartCount();
        this.cartService.refreshCart();
      },
      error: (err) => {
        console.error('Ошибка при добавлении в корзину', err);
      }
    });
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

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      for (let i = 0; i < input.files.length; i++) {
        this.selectedFiles.push(input.files[i]);
      }
    }
  }

  removeFile(index: number) {
    this.selectedFiles.splice(index, 1);
  }

  setRating(value: number) {
    this.rating = value;
  }

  submitReview() {
    if (!this.reviewText || this.rating === 0) {
      this.modalService.showInfo('Пожалуйста, выберите рейтинг и напишите отзыв', 'Заполните поля');
      return;
    }

    const reviewData = {
      rating: this.rating,
      comment: this.reviewText,
      productId: this.product.id,
    };

    const formData = new FormData();

    formData.append(
      'createProductRatingRequest',
      new Blob([JSON.stringify(reviewData)], { type: 'application/json' })
    );

    this.selectedFiles.forEach(file => {
      formData.append('files', file);
    });

    this.reviewService.submitReview(formData).subscribe({
      next: (res) => {
        this.modalService.showSuccess('Отзыв отправлен!');
        this.reviewText = '';
        this.selectedFiles = [];
        this.rating = 0;
      },
      error: (err) => {
        console.error(err);
        this.modalService.showError('Ошибка при отправке отзыва');
      }
    });
  }

  loadRatings() {
    this.productService.getProductRatings(this.product.id, this.page, this.size).subscribe({
      next: (pageResponse) => {
        console.log('Ответ пагинации:', pageResponse);

        this.productRatings = pageResponse.content;
        this.totalPages = pageResponse.totalPages;
        this.totalElements = pageResponse.totalElements;
        this.page = pageResponse.number;
      },
      error: (err) => console.error('Ошибка загрузки отзывов:', err)
    });
  }

  changePage(newPage: number) {
    if (newPage < 0 || newPage >= this.totalPages || newPage === this.page) return;
    this.page = newPage;
    this.loadRatings();
  }
}
