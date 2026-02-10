import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BannerSliderComponent } from "../../core/components/banner-slider/banner-slider.component";
import { CategorySliderComponent } from "../../core/components/category-slider/category-slider.component";
import { PartnersSliderComponent } from "../../core/components/partners-slider/partners-slider.component";
import { ProductService } from "../../core/services/product.service";
import { map, Observable } from "rxjs";
import { AsyncPipe, CurrencyPipe, NgForOf, NgIf } from "@angular/common";
import { FavoriteService } from "../../core/services/favorite.service";
import { ReviewService } from "../../core/services/review.service";
import { RouterLink } from "@angular/router";
import { ModalComponent } from "../../shared/modal/modal.component";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { UnitType } from "../../models/UnitType";
import { KeycloakService } from "keycloak-angular";
import { AuthService } from "../../core/services/auth.service";
import { CartService } from "../../core/services/cart.service";
import { ModalService } from "../../core/services/modal.service";
import { BlogService } from "../../core/services/blog.service";
import { BlogCardComponent } from "../../shared/components/blog-card/blog-card.component";
import { BlogPostListDto } from "../../models/Blog";

@Component({
    selector: 'app-home',
    imports: [
        BannerSliderComponent,
        PartnersSliderComponent,
        NgForOf,
        AsyncPipe,
        NgIf,
        RouterLink,
        CurrencyPipe,
        ModalComponent,
        ReactiveFormsModule,
        FormsModule,
        BlogCardComponent
    ],
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit, OnDestroy {
    @ViewChild('cartModal') cartModal!: ModalComponent;
    products$!: Observable<any>;
    categoriesWithProducts$!: Observable<any[]>;
    favorites: number[] = [];
    selectedCartProduct: any;
    totalPrice = 0;
    quantity = 1;
    authenticated: any;
    alreadyInCart: any;
    latestPosts: BlogPostListDto[] = [];

    targetDate = new Date();
    diff: number = 0;
    interval: any;

    days = 0;
    hours = 0;
    minutes = 0;
    seconds = 0;

    activeTab = 0;

    unitLabels: Record<any, string> = {
        [UnitType.PCS]: 'шт',
        [UnitType.KG]: 'кг',
        [UnitType.TON]: 'тонн',
        [UnitType.LITER]: 'литр',
        [UnitType.BOX]: 'коробка',
        [UnitType.PACK]: 'упаковка'
    };

    testimonials = [
        {
            name: 'Алия Нурмагамбетова',
            role: 'Покупатель',
            image: 'https://randomuser.me/api/portraits/women/44.jpg',
            rating: 5.0,
            comment: 'Очень довольна качеством продуктов! Заказывала молочные изделия и овощи — всё свежее, как будто только с грядки. Радует, что поддерживаем местных фермеров.',
        },
        {
            name: 'Ерлан Сатпаев',
            role: 'Покупатель',
            image: 'https://randomuser.me/api/portraits/men/21.jpg',
            rating: 4.5,
            comment: 'Freshmat дүкенінен жиі тапсырыс беремін. Жеткізу қызметі өте жылдам, ал өнімдер табиғи әрі дәмді. Әсіресе ет өнімдерінің сапасы жоғары. Рахмет!',
        },
        {
            name: 'Мария Иванова',
            role: 'Покупатель',
            image: 'https://randomuser.me/api/portraits/women/68.jpg',
            rating: 5.0,
            comment: 'Прекрасный сервис! Удобно, что можно купить всё в одном месте. Цены приемлемые, а качество намного выше, чем в супермаркетах. Буду заказывать ещё.',
        },
        {
            name: 'Айдос Керімқұлов',
            role: 'Покупатель',
            image: 'https://randomuser.me/api/portraits/men/32.jpg',
            rating: 4.8,
            comment: 'Өте керемет бастама! Ауыл шаруашылығы өнімдерін тікелей өндірушіден алу мүмкіндігі біз үшін өте маңызды. Барлығы жаңа және таза. Сәттілік тілеймін!',
        }
    ];

    constructor(productService: ProductService,
        private keycloak: KeycloakService,
        private cartService: CartService,
        private authService: AuthService,
        private favoriteService: FavoriteService,
        private ratingService: ReviewService,
        private modalService: ModalService,
        private blogService: BlogService) {

        this.categoriesWithProducts$ = productService.getTopCategoriesWithProducts();

        this.isAuthenticated();
    }

    ngOnInit() {
        this.targetDate.setDate(this.targetDate.getDate() + 365);

        this.interval = setInterval(() => {
            this.updateCountdown();
        }, 1000);

        this.updateCountdown();
        this.loadLatestPosts();
    }

    loadLatestPosts() {
        this.blogService.getAllPosts().subscribe({
            next: (posts) => {
                this.latestPosts = posts.slice(0, 3);
            },
            error: (err) => console.error('Error loading home posts:', err)
        });
    }

    updateCountdown() {
        const now = new Date().getTime();
        const target = this.targetDate.getTime();
        this.diff = target - now;

        if (this.diff < 0) {
            this.diff = 0;
            clearInterval(this.interval);
        }

        this.days = Math.floor(this.diff / (1000 * 60 * 60 * 24));
        this.hours = Math.floor((this.diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        this.minutes = Math.floor((this.diff % (1000 * 60 * 60)) / (1000 * 60));
        this.seconds = Math.floor((this.diff % (1000 * 60)) / 1000);
    }

    ngOnDestroy() {
        clearInterval(this.interval);
    }

    async isAuthenticated() {
        this.authenticated = await this.authService.isAuthenticated();
    }

    isFavorite(productId: number): boolean {
        return this.favorites.includes(productId);
    }

    toggleFavorite(event: Event, id: number): void {
        event.preventDefault();

        this.favoriteService.toggleFavorite(id)
            .subscribe({
                next: (res: any) => {
                    this.isFavorite = res.isFavorite;
                },
                error: (err) => console.error(err)
            });
    }

    openCartModal(product: any) {
        this.selectedCartProduct = product;
        this.calculateTotal();
        this.ratingService.getProductRatingCount(product.id).subscribe({
            next: (count: number) => {
                this.selectedCartProduct.ratingCount = count;
            },
            error: (err) => {
                console.error(err);
            }
        });

        this.cartModal.open();
    }

    increase() {
        if (this.quantity < this.selectedCartProduct.stockQuantity) {
            this.quantity++;
        } else {
            this.modalService.showWarning(`❗ Нельзя заказать больше, чем ${this.selectedCartProduct.stockQuantity} ${this.unitLabels[this.selectedCartProduct.unit]}.`, 'Внимание');
        }
        this.calculateTotal();
    }

    decrease() {
        if (this.quantity > 1) {
            this.quantity--;
        }
        this.calculateTotal();
    }

    onQuantityChange(value: number) {
        if (value < 1) {
            this.quantity = 1;
        } else if (value > this.selectedCartProduct.stockQuantity) {
            this.quantity = this.selectedCartProduct.stockQuantity;
            this.modalService.showWarning(`❗ Максимум ${this.selectedCartProduct.stockQuantity} ${this.unitLabels[this.selectedCartProduct.unit]}.`, 'Внимание');
        } else {
            this.quantity = value;
        }

        this.calculateTotal();
    }

    calculateTotal() {
        const price = this.selectedCartProduct.finalPrice && this.selectedCartProduct.finalPrice !== this.selectedCartProduct.price
            ? this.selectedCartProduct.finalPrice
            : this.selectedCartProduct.price;

        this.totalPrice = price * this.quantity;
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

    addToCart() {
        if (!this.authenticated) {
            this.keycloak.login();
            return;
        }

        if (this.alreadyInCart) {
            return;
        }

        this.cartService.addProductToCart(this.selectedCartProduct.id, this.quantity).subscribe({
            next: (response) => {
                this.alreadyInCart = true;
                this.cartService.refreshCartCount();
                this.cartService.refreshCart();
            },
            error: (err) => {
                console.error('Ошибка при добавлении в корзину', err);
            }
        });
    }
}
