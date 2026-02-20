import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { ProductService } from "../../../core/services/product.service";
import { ProductListResponse } from "../../../models/ProductResponse";
import { CurrencyPipe, DecimalPipe, NgClass, NgForOf, NgIf } from "@angular/common";
import { PageResponse } from "../../../models/PageResponse";
import { FormsModule } from "@angular/forms";
import { CategoryService } from "../../../core/services/category.service";
import { FavoriteService } from "../../../core/services/favorite.service";
import { AuthService } from "../../../core/services/auth.service";
import { ModalComponent } from "../../../shared/modal/modal.component";
import { UnitType } from "../../../models/UnitType";
import { ReviewService } from "../../../core/services/review.service";
import { KeycloakService } from "keycloak-angular";
import { CartService } from "../../../core/services/cart.service";
import { ProductCardComponent } from "../../../shared/components/product-card/product-card.component";
import { PageBreadcrumbComponent } from "../../../shared/components/page-breadcrumb/page-breadcrumb.component";
import { ModalService } from "../../../core/services/modal.service";
import { LoadingSpinnerComponent } from "../../../shared/components/loading-spinner/loading-spinner.component";
import { FarmerService } from "../../../core/services/farmer.service";

@Component({
  selector: 'app-main',
  imports: [
    RouterLink,
    NgForOf,
    FormsModule,
    NgIf,
    ModalComponent,
    CurrencyPipe,
    ProductCardComponent,
    PageBreadcrumbComponent,
    LoadingSpinnerComponent,
    DecimalPipe,
    NgClass
  ],
  templateUrl: './main.component.html',
  styleUrl: './main.component.css'
})
export class MainComponent implements AfterViewInit, OnDestroy, OnInit {

  @ViewChild('cartModal') cartModal!: ModalComponent;
  authorized: any;

  products: ProductListResponse[] = [];
  isLoading = true;
  selectedCategoryIds: number[] = [];
  pageNumber = 0;
  pageSize = 6;
  totalElements = 0;
  totalPages = 0;
  categories: any[] = [];
  treeCategories: any[] = [];
  favorites: number[] = [];
  cartMap: Map<number, number> = new Map();
  selectedCartProduct: any;

  alreadyInCart: any;
  quantity = 1;
  totalPrice = 0;

  searchTerm: string = '';
  filteredTreeCategories: any[] = [];

  priceMin: number = 0;
  priceMax: number = 0;
  searchQuery: string = '';
  selectedSort = '';

  filters: any = {};

  unitLabels: Record<any, string> = {
    [UnitType.PCS]: 'шт',
    [UnitType.KG]: 'кг',
    [UnitType.TON]: 'тонн',
    [UnitType.LITER]: 'литр',
    [UnitType.BOX]: 'коробка',
    [UnitType.PACK]: 'упаковка'
  };

  constructor(private el: ElementRef,
    private productService: ProductService,
    private categoryService: CategoryService,
    private favoriteService: FavoriteService,
    private ratingService: ReviewService,
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private keycloak: KeycloakService,
    private farmerService: FarmerService,
    private modalService: ModalService) {
  }

  farmers: any[] = [];
  filteredFarmers: any[] = [];
  farmerSearchQuery: string = '';
  selectedFarmers: any[] = [];
  farmerQuickFilter: 'all' | 'verified' | 'top' = 'all';

  @ViewChild('farmerModal') farmerModal!: ModalComponent;

  loadFarmers() {
    this.farmerService.getAllFarmers().subscribe({
      next: (data) => {
        this.farmers = data;
        this.filteredFarmers = data;

        // Auto-select if farmerIds in URL
        const farmerIdsStr = this.route.snapshot.queryParamMap.get('farmerIds');
        if (farmerIdsStr) {
          const ids = farmerIdsStr.split(',').map(Number);
          this.selectedFarmers = this.farmers.filter(f => ids.includes(f.id));
          this.filters.farmerIds = ids;
          this.loadProducts();
        }
      },
      error: (err) => console.error('Error loading farmers:', err)
    });
  }

  onFarmerSelect(farmer: any) {
    const index = this.selectedFarmers.findIndex(f => f.id === farmer.id);
    if (index === -1) {
      this.selectedFarmers.push(farmer);
    } else {
      this.selectedFarmers.splice(index, 1);
    }

    this.filters.farmerIds = this.selectedFarmers.map(f => f.id);
    this.pageNumber = 0;
    this.loadProducts();

    // Update query params
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { farmerIds: this.filters.farmerIds.length ? this.filters.farmerIds.join(',') : null },
      queryParamsHandling: 'merge'
    });
  }

  isFarmerSelected(farmerId: number): boolean {
    return this.selectedFarmers.some(f => f.id === farmerId);
  }

  clearFarmerFilter(farmerId?: number) {
    if (farmerId) {
      this.selectedFarmers = this.selectedFarmers.filter(f => f.id !== farmerId);
    } else {
      this.selectedFarmers = [];
    }

    this.filters.farmerIds = this.selectedFarmers.map(f => f.id);
    this.pageNumber = 0;
    this.loadProducts();

    // Update query params
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { farmerIds: this.filters.farmerIds.length ? this.filters.farmerIds.join(',') : null },
      queryParamsHandling: 'merge'
    });
  }

  setFarmerQuickFilter(filter: 'all' | 'verified' | 'top') {
    this.farmerQuickFilter = filter;
    this.onFarmerSearch();
  }

  onFarmerSearch() {
    const term = this.farmerSearchQuery.toLowerCase().trim();
    let result = this.farmers;

    // Apply quick filter
    if (this.farmerQuickFilter === 'verified') {
      result = result.filter(f => f.verified);
    } else if (this.farmerQuickFilter === 'top') {
      result = result.filter(f => (f.rating || 0) >= 4.5);
    }

    // Apply search term
    if (term) {
      result = result.filter(f =>
        f.farmName.toLowerCase().includes(term) ||
        (f.farmAddress && f.farmAddress.toLowerCase().includes(term))
      );
    }

    this.filteredFarmers = result;
  }

  openFarmerModal() {
    this.farmerModal.open();
  }

  async ngOnInit() {
    this.authorized = await this.authService.isAuthenticated();

    this.loadCategories();

    this.route.queryParams.subscribe(params => {
      const categoryId = +params['categoryId'];
      if (categoryId) {
        const category = this.findCategoryById(this.treeCategories, categoryId);
        if (category) {
          const allIds = this.getAllCategoryIds(category);
          this.selectedCategoryIds = allIds;
          this.expandSelectedCategories(this.treeCategories);
          this.applyCategoryFilter();
        }
      }

      const search = params['search'];
      if (search) {
        this.searchQuery = search;
        this.filters.search = search;
        this.loadProducts();
      }

      const farmerId = +params['farmerId'];
      if (farmerId) {
        this.filters.farmerId = farmerId;
        this.loadProducts();
      }
    });

    this.loadProducts();
    this.loadFarmers();

    if (this.authorized) {
      this.cartService.cart$.subscribe(cart => {
        const newMap = new Map<number, number>();
        if (cart && cart.items) {
          cart.items.forEach((item: any) => {
            newMap.set(item.productId, item.quantity);
          });
        }
        this.cartMap = newMap;
      });

      this.cartService.refreshCart();
    }
  }



  ngAfterViewInit(): void {
    this.initNiceSelect();
  }

  private initNiceSelect() {
    const selects = $(this.el.nativeElement).find('.select_js');
    (selects as any).niceSelect('destroy');
    (selects as any).niceSelect();

    selects.off('change').on('change', (event: any) => {
      const value = event.target.value;
      this.onSortChangeValue(value);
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

  ngOnDestroy(): void {
    const selects = $(this.el.nativeElement).find('.select_js');
    (selects as any).niceSelect('destroy');
  }

  loadCategories() {
    this.categoryService.getCategoryList().subscribe((data) => {
      this.categories = data;
      this.treeCategories = this.buildCategoryTree(data);
      this.filteredTreeCategories = this.treeCategories;

      this.route.queryParams.subscribe(params => {
        const categoryId = +params['categoryId'];
        if (categoryId) {
          const category = this.findCategoryById(this.treeCategories, categoryId);
          if (category) {
            const allIds = this.getAllCategoryIds(category);
            this.selectedCategoryIds = allIds;
            this.expandSelectedCategories(this.treeCategories);
            this.applyCategoryFilter();
          }
        }
      });
    });
  }

  buildCategoryTree(categories: any[]): any[] {
    const map = new Map<number, any>();
    const roots: any[] = [];

    categories.forEach(cat => {
      cat.children = [];
      cat.expanded = false;
      map.set(cat.id, cat);
    });

    categories.forEach(cat => {
      if (cat.parentId) {
        const parent = map.get(cat.parentId);
        if (parent) parent.children.push(cat);
      } else {
        roots.push(cat);
      }
    });

    return roots;
  }

  toggleCategory(category: any, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    category.expanded = !category.expanded;
  }

  loadFavorites(): void {
    this.favoriteService.getFavorites().subscribe({
      next: (favorites) => {
        this.favorites = favorites.map(f => f.product.id);
      },
      error: (err) => console.error(err)
    });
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

  onToggleFavorite(productId: number): void {
    this.favoriteService.toggleFavorite(productId)
      .subscribe({
        next: (res: any) => {
          if (res.isFavorite) {
            this.favorites.push(productId);
          } else {
            this.favorites = this.favorites.filter(id => id !== productId);
          }
        },
        error: (err) => console.error(err)
      });
  }


  onCategorySearch(): void {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filteredTreeCategories = this.treeCategories;
      this.collapseAll(this.treeCategories);
      return;
    }

    this.filteredTreeCategories = this.filterTree(this.treeCategories, term);
  }

  filterTree(categories: any[], term: string): any[] {
    return categories
      .map(cat => {
        const match = cat.name.toLowerCase().includes(term);
        const filteredChildren = this.filterTree(cat.children, term);

        if (match || filteredChildren.length) {
          return {
            ...cat,
            expanded: true,
            children: filteredChildren
          };
        }
        return null;
      })
      .filter(cat => cat !== null);
  }

  collapseAll(categories: any[]) {
    for (const cat of categories) {
      cat.expanded = false;
      if (cat.children) this.collapseAll(cat.children);
    }
  }

  loadProducts(): void {
    this.isLoading = true;
    this.productService
      .getProducts(this.pageNumber, this.pageSize, this.filters)
      .subscribe({
        next: (res: PageResponse<ProductListResponse>) => {
          this.products = res.content;
          this.pageNumber = res.number;
          this.pageSize = res.size;
          this.totalElements = res.totalElements;
          this.totalPages = res.totalPages;

          if (this.authorized) {
            this.loadFavorites();
          }

          setTimeout(() => this.initNiceSelect());
          this.isLoading = false;
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
        }
      });
  }

  applyPriceFilter(): void {
    if (this.priceMin) this.filters.minPrice = this.priceMin;
    else delete this.filters.minPrice;

    if (this.priceMax) this.filters.maxPrice = this.priceMax;
    else delete this.filters.maxPrice;

    this.pageNumber = 0;
    this.loadProducts();
  }

  onPriceRangeChange(): void {
    // Ensure min doesn't exceed max
    if (this.priceMin > this.priceMax && this.priceMax !== 0) {
      this.priceMin = this.priceMax;
    }
  }


  onSearch(event: Event): void {
    event.preventDefault();

    if (this.searchQuery.trim()) this.filters.search = this.searchQuery.trim();
    else delete this.filters.search;

    this.pageNumber = 0;
    this.loadProducts();
  }

  onPageChange(event: { pageIndex: number; pageSize: number }) {
    this.pageNumber = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadProducts();
  }

  onSortChangeValue(value: string): void {
    switch (value) {
      case 'priceAsc':
        this.filters.sortBy = 'price';
        this.filters.sortOrder = 'asc';
        break;
      case 'priceDesc':
        this.filters.sortBy = 'price';
        this.filters.sortOrder = 'desc';
        break;
      case 'ratingDesc':
        this.filters.sortBy = 'rating';
        this.filters.sortOrder = 'desc';
        break;
      case 'salesDesc':
        this.filters.sortBy = 'orders';
        this.filters.sortOrder = 'desc';
        break;
      default:
        delete this.filters.sortBy;
        delete this.filters.sortOrder;
    }

    this.pageNumber = 0;
    this.loadProducts();
  }

  onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.onSortChangeValue(value);
  }

  private cleanFilters() {
    Object.keys(this.filters).forEach((key) => {
      const value = this.filters[key];
      if (value === '' || value === null || value === undefined) {
        delete this.filters[key];
      }
    });
  }

  get shownText(): string {
    if (!this.products || this.products.length === 0) return 'Показаны 0–0 из 0 результатов';

    const pageNum = this.pageNumber ?? 0;
    const size = this.pageSize ?? 0;
    const start = pageNum * size + 1;
    const end = start + this.products.length - 1;

    return `Показаны ${start}–${end} из ${this.totalElements} результатов`;
  }

  isCategorySelected(id: number): boolean {
    return this.selectedCategoryIds.includes(id);
  }

  getAllCategoryIds(category: any): number[] {
    const ids = [category.id];
    if (category.children && category.children.length > 0) {
      for (const child of category.children) {
        ids.push(...this.getAllCategoryIds(child));
      }
    }
    return ids;
  }

  onCategoryClick(category: any, event: Event): void {
    event.stopPropagation();

    const allIds = this.getAllCategoryIds(category);

    const alreadySelected = allIds.every(id => this.selectedCategoryIds.includes(id));

    if (alreadySelected) {
      this.selectedCategoryIds = this.selectedCategoryIds.filter(id => !allIds.includes(id));
    } else {
      this.selectedCategoryIds.push(...allIds.filter(id => !this.selectedCategoryIds.includes(id)));
    }

    this.applyCategoryFilter();
  }


  applyCategoryFilter(): void {
    if (this.selectedCategoryIds.length > 0) {
      this.filters.categoryIds = [...this.selectedCategoryIds];
    } else {
      delete this.filters.categoryIds;
    }

    this.pageNumber = 0;
    this.loadProducts();
  }

  openCartModal(product: any) {
    this.selectedCartProduct = product;
    this.quantity = product.minOrderQuantity || 1;
    this.calculateTotal();
    this.ratingService.getProductRatingCount(product.id).subscribe({
      next: (count: number) => {
        this.selectedCartProduct.ratingCount = count;
      },
      error: (err) => {
        console.error(err);
      }
    });

    console.log(this.selectedCartProduct)
    this.cartModal.open();
  }

  addToCartFromCard(product: ProductListResponse): void {
    if (!this.authorized) {
      this.keycloak.login();
      return;
    }

    const qty = product.minOrderQuantity || 1;

    if (qty > 1) {
      this.modalService.showInfo(
        `Минимальный заказ для этого товара: ${qty} ${this.unitLabels[product.unit]}. Добавлено ${qty} ${this.unitLabels[product.unit]}.`,
        'Минимальный заказ'
      );
    }

    this.cartService.addProductToCart(product.id, qty).subscribe({
      next: () => {
        // Subscription will update cartMap automatically
      },
      error: (err) => console.error(err)
    });
  }

  onQuantityChangeFromCard(event: { productId: number, quantity: number }): void {
    const product = this.products.find(p => p.id === event.productId);
    const minQty = product?.minOrderQuantity || 1;

    if (event.quantity > 0 && event.quantity < minQty) {
      this.modalService.showInfo(
        `Минимальный заказ для этого товара: ${minQty} ${this.unitLabels[product?.unit || '']}.`,
        'Внимание'
      );
      return; // Prevent decreasing below minQty (except for 0/remove)
    }

    if (event.quantity <= 0) {
      this.cartService.removeItem(event.productId).subscribe({
        next: () => {
          // Subscription will update cartMap automatically
        },
        error: (err) => console.error(err)
      });
    } else {
      this.cartService.updateQuantity(event.productId, event.quantity).subscribe({
        next: () => {
          // Subscription will update cartMap automatically
        },
        error: (err) => console.error(err)
      });
    }
  }


  addToCart() {
    if (!this.authorized) {
      this.keycloak.login();
      return;
    }

    if (this.alreadyInCart) {
      console.log('Товар уже в корзине');
      return;
    }

    this.cartService.addProductToCart(this.selectedCartProduct.id, this.quantity).subscribe({
      next: (response) => {
        console.log('Добавлено в корзину:', response);
        this.alreadyInCart = true;
        this.cartMap.set(this.selectedCartProduct.id, this.quantity); // Also update map here
        this.cartService.refreshCartCount();
        this.cartService.refreshCart();
      },
      error: (err) => {
        console.error('Ошибка при добавлении в корзину', err);
      }
    });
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
    const min = this.selectedCartProduct?.minOrderQuantity || 1;
    if (this.quantity > min) {
      this.quantity--;
    } else {
      this.modalService.showInfo(
        `Минимальный заказ для этого товара: ${min} ${this.unitLabels[this.selectedCartProduct?.unit]}.`,
        'Внимание'
      );
    }
    this.calculateTotal();
  }

  onQuantityChange(value: number) {
    const min = this.selectedCartProduct?.minOrderQuantity || 1;
    if (value < min) {
      this.quantity = min;
      this.modalService.showInfo(
        `Минимальный заказ для этого товара: ${min} ${this.unitLabels[this.selectedCartProduct?.unit]}.`,
        'Внимание'
      );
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

  findCategoryById(categories: any[], id: number): any | null {
    for (const cat of categories) {
      if (cat.id === id) return cat;
      if (cat.children?.length) {
        const found = this.findCategoryById(cat.children, id);
        if (found) return found;
      }
    }
    return null;
  }

  expandSelectedCategories(categories: any[]) {
    for (const cat of categories) {
      if (this.selectedCategoryIds.includes(cat.id)) {
        cat.expanded = true;
        if (cat.children) this.expandSelectedCategories(cat.children);
      }
    }
  }
}
