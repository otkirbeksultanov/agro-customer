import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterLink } from "@angular/router";
import { ProductService } from "../../services/product.service";
import { ProductListResponse } from "../../../models/ProductResponse";
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from "rxjs";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [
        RouterLink,
        CommonModule,
        FormsModule
    ],
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit, OnDestroy {
    searchQuery: string = '';
    suggestions: ProductListResponse[] = [];
    showSuggestions: boolean = false;
    isSearching: boolean = false;
    hasNoResults: boolean = false;
    private searchSubject = new Subject<string>();
    private destroy$ = new Subject<void>();

    constructor(
        private productService: ProductService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.searchSubject.pipe(
            debounceTime(300),
            distinctUntilChanged(),
            takeUntil(this.destroy$)
        ).subscribe(query => {
            if (query.trim().length >= 1) {
                this.fetchSuggestions(query);
            } else {
                this.suggestions = [];
                this.showSuggestions = false;
                this.hasNoResults = false;
            }
        });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    onSearchInput(event: any): void {
        this.searchQuery = event.target.value;
        this.searchSubject.next(this.searchQuery);
    }

    fetchSuggestions(query: string): void {
        this.isSearching = true;
        this.hasNoResults = false;
        this.productService.searchSuggestions(query).subscribe({
            next: (res) => {
                this.suggestions = res.content;
                this.showSuggestions = true;
                this.hasNoResults = this.suggestions.length === 0;
                this.isSearching = false;
            },
            error: (err) => {
                console.error('Search error:', err);
                this.showSuggestions = false;
                this.isSearching = false;
            }
        });
    }

    navigateToSearch(): void {
        if (this.searchQuery.trim()) {
            this.router.navigate(['/products'], { queryParams: { search: this.searchQuery.trim() } });
            this.showSuggestions = false;
        }
    }

    selectProduct(product: ProductListResponse): void {
        this.router.navigate(['/products', product.slug]);
        this.showSuggestions = false;
        this.searchQuery = '';
    }

    onBlur(): void {
        // Delay to allow clicking on suggestions
        setTimeout(() => {
            this.showSuggestions = false;
        }, 200);
    }
}
