import {Component, OnInit} from '@angular/core';
import {FavoriteService} from "../../../core/services/favorite.service";
import {CustomerService} from "../../../core/services/customer.service";
import {NgForOf} from "@angular/common";
import {RouterLink} from "@angular/router";

@Component({
  selector: 'app-wishlist',
  imports: [
    NgForOf,
    RouterLink
  ],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css'
})
export class WishlistComponent implements OnInit{

  customerProfile: any;
  products: any;

  constructor(private favoriteService: FavoriteService, private customerService: CustomerService) {
  }

  ngOnInit() {
    this.customerService.profile$.subscribe({
      next: (profile) => {
        this.customerProfile = profile;
      },
      error: (err) => {
        console.error('Ошибка при загрузке профиля', err);
      }
    });
    this.customerService.getProfile().subscribe();

    this.loadWishlist();
  }

  loadWishlist() {
    this.favoriteService.getFavorites().subscribe({
      next: (data) => {
        this.products = data;
      },
      error: err => {
        console.error(err);
      }
    })
  }
}
