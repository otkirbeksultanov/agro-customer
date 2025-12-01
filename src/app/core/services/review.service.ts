import { Injectable } from '@angular/core';
import {ApiService} from "./api.service";

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  constructor(private api: ApiService) {
  }

  submitReview(formData: FormData) {
    return this.api.post('rating', formData);
  }

  getCustomerReviews(page: number = 0) {
    return this.api.get(`rating/customer?page=${page}&size=10`);
  }

  getProductRatingCount(productId: number) {
    return this.api.get<number>(`rating/${productId}/count`);
  }
}
