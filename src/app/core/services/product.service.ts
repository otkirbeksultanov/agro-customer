import { Injectable } from '@angular/core';
import { ApiService } from "./api.service";
import { ProductListResponse } from "../../models/ProductResponse";
import { PageResponse } from "../../models/PageResponse";
import { ProductDetail } from "../../models/ProductDetail";
import { ProductRating } from "../../models/ProductRating";

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  constructor(private api: ApiService) {
  }

  getProducts(
    pageNumber: number = 0,
    pageSize: number = 10,
    filters?: {
      search?: string;
      minPrice?: number;
      maxPrice?: number;
      categoryIds?: number[];
      minRating?: number;
      sortBy?: 'price' | 'rating' | 'orders' | 'newest';
      sortOrder?: 'asc' | 'desc';
      farmerIds?: number[];
    }
  ) {
    const params = new URLSearchParams({
      pageNumber: (pageNumber ?? 0).toString(),
      pageSize: (pageSize ?? 10).toString(),
    });

    if (filters) {
      if (filters.search) params.append('search', filters.search);
      if (filters.minPrice != null) params.append('minPrice', filters.minPrice.toString());
      if (filters.maxPrice != null) params.append('maxPrice', filters.maxPrice.toString());
      if (filters.categoryIds && filters.categoryIds.length)
        params.append('categoryIds', filters.categoryIds.join(','));
      if (filters.minRating != null) params.append('minRating', filters.minRating.toString());
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
      if (filters.farmerIds && filters.farmerIds.length)
        params.append('farmerIds', filters.farmerIds.join(','));
    }

    return this.api.get<PageResponse<ProductListResponse>>(
      `products/published?${params.toString()}`
    );
  }

  getTopCategoriesWithProducts() {
    return this.api.get<any>('products/top-by-categories');
  }

  getProductBySlug(slug: string) {
    return this.api.get<ProductDetail>(`products/slug/${slug}`);
  }

  getProductRatings(id: number, page: number = 0, size: number = 10) {
    return this.api.get<PageResponse<ProductRating>>(`rating/${id}?page=${page}&size=${size}`);
  }

  hasRated(productId: number) {
    return this.api.get<boolean>(`rating/has-rated/${productId}`);
  }

  searchSuggestions(query: string) {
    return this.api.get<PageResponse<ProductListResponse>>(`products/search?query=${query}`);
  }
}
