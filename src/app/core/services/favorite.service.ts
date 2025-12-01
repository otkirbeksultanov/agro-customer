import { Injectable } from '@angular/core';
import { ApiService } from "./api.service";
import { BehaviorSubject, map } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {
  private favoriteCountSubject = new BehaviorSubject<number>(0);
  favoriteCount$ = this.favoriteCountSubject.asObservable();

  constructor(private api: ApiService) {}

  toggleFavorite(productId: number) {
    return this.api.post(`favorites/toggle/${productId}`, {}).pipe(
        map((res: any) => {
          this.refreshFavoriteCount();
          return res;
        })
    );
  }

  getFavorites() {
    return this.api.get<any[]>(`favorites`);
  }

  getFavoriteCount() {
    return this.api.get<{ count: number }>('favorites/count');
  }

  isFavorite(productId: number) {
    return this.getFavorites().pipe(
        map(favs => favs.some(p => p.id === productId))
    );
  }

  refreshFavoriteCount() {
    this.getFavoriteCount().subscribe({
      next: (res) => this.favoriteCountSubject.next(res.count),
      error: () => this.favoriteCountSubject.next(0)
    });
  }

  updateFavoriteCountManually(count: number) {
    this.favoriteCountSubject.next(count);
  }
}
