import {Component, ElementRef, HostListener, OnInit} from '@angular/core';
import {Router, RouterLink, RouterLinkActive} from "@angular/router";
import {AuthService} from "../../services/auth.service";
import {NgForOf, NgIf, NgTemplateOutlet} from "@angular/common";
import {CustomerService} from "../../services/customer.service";
import {FavoriteService} from "../../services/favorite.service";
import {CartService} from "../../services/cart.service";
import {CategoryService} from "../../services/category.service";

@Component({
    selector: 'app-nav',
    imports: [
        RouterLink,
        RouterLinkActive,
        NgIf,
        NgForOf,
        NgTemplateOutlet,
    ],
    templateUrl: './nav.component.html',
    styleUrl: './nav.component.scss'
})
export class NavComponent implements OnInit {

    authenticated = false;
    cart: any;
    menuOpen = false;
    favoriteCount = 0;
    cartCount = 0;
    categoryTree: any;

    constructor(private authService: AuthService,
                private eRef: ElementRef,
                private favoriteService: FavoriteService,
                private router: Router,
                private categoryService: CategoryService,
                private cartService: CartService) {}

    async ngOnInit() {
        this.authenticated = await this.authService.isAuthenticated();

        if (this.authenticated) {
            this.cartService.cartCount$.subscribe(count => this.cartCount = count);
            this.cartService.cart$.subscribe(cart => this.cart = cart);
            this.cartService.refreshCart();

            this.favoriteService.favoriteCount$.subscribe(count => this.favoriteCount = count);
            this.favoriteService.refreshFavoriteCount();
        }

        this.loadCategoriesTree();
    }

    loadCategoriesTree() {
        this.categoryService.getCategoryTree().subscribe({
            next: (res) => {
                this.categoryTree = res;
            },
            error: (err) => {
                console.error(err);
            }
        })
    }

    login() {
        this.authService.login();
    }

    getFavoriteCount() {
        this.favoriteService.getFavoriteCount().subscribe({
            next: (res) => this.favoriteCount = res.count,
            error: (err) => console.error(err)
        });
    }

    getCartCount() {
        this.cartService.cartCount$.subscribe(count => {
            this.cartCount = count;
        });

        this.cartService.refreshCartCount();
    }

    getCustomerCart() {
        this.cartService.getMyCart().subscribe({
            next: (res) => this.cart = res,
            error: (err) => console.error(err)
        });
    }

    toggleMenu() {
        this.menuOpen = !this.menuOpen;
    }

    @HostListener('document:click', ['$event'])
    handleClickOutside(event: Event) {
        if (!this.eRef.nativeElement.contains(event.target)) {
            this.menuOpen = false;
        }
    }

    updateQuantity(productId: number, quantity: number) {
        if (quantity <= 0) {
            this.removeItemFromCart(productId);
            return;
        }
        this.cartService.updateQuantity(productId, quantity).subscribe({
            next: () => {
                // Subscription handles the rest
            },
            error: (err) => console.error(err)
        });
    }

    removeItemFromCart(id: number) {

        this.cartService.removeItem(id).subscribe({
            next: () => {
                this.getCartCount();
                this.getCustomerCart();
            },
            error: (err) => {
                console.error(err);
            }
        });
    }

    openCart() {
        if (!this.authenticated) {
            this.authService.login();
        } else {
            this.router.navigate(['/cart']);
        }
    }

    openFavorites() {
        if(!this.authenticated) {
            this.authService.login();
        } else {
            this.router.navigate(['/profile/wishlist'])
        }
    }

    goToCategory(category: any, event: Event) {
        event.preventDefault();
        event.stopPropagation();

        this.router.navigate(['/products'], { queryParams: { categoryId: category.id } });
    }
}
