import {Component, OnInit} from '@angular/core';
import {ReviewService} from "../../../core/services/review.service";
import {NgForOf, NgIf} from "@angular/common";
import {TimeAgoPipe} from "../../../shared/time-ago/time-ago.pipe";
import {CustomerService} from "../../../core/services/customer.service";
import {RouterLink} from "@angular/router";

@Component({
  selector: 'app-reviews',
  imports: [
    NgForOf,
    NgIf,
    TimeAgoPipe,
    RouterLink
  ],
  templateUrl: './reviews.component.html',
  styleUrl: './reviews.component.css'
})
export class ReviewsComponent implements OnInit {
  reviews: any[] = [];
  pageInfo: any;
  selectedImage: string | null = null;
  currentPage = 0;
  customerProfile: any;

  constructor(private reviewService: ReviewService, private customerService: CustomerService) {}

  ngOnInit() {
    this.loadReviews(0);

    this.customerService.profile$.subscribe({
      next: (profile) => {
        this.customerProfile = profile;
      },
      error: (err) => {
        console.error('Ошибка при загрузке профиля', err);
      }
    });
    this.customerService.getProfile().subscribe();
  }

  loadReviews(page: number) {
    this.reviewService.getCustomerReviews(page).subscribe({
      next: (data: any) => {
        this.reviews = data.content;
        this.pageInfo = data;
        this.currentPage = data.number;
      },
      error: (err) => console.error(err)
    });
  }

  openImageModal(image: string) {
    this.selectedImage = image;
    document.body.style.overflow = 'hidden';
  }


  closeImageModal() {
    this.selectedImage = null;
    document.body.style.overflow = '';
  }

  goToPage(page: number) {
    if (page >= 0 && page < this.pageInfo.totalPages) {
      this.loadReviews(page);
    }
  }
}
