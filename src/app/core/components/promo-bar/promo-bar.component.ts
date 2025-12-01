import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import {NgIf} from "@angular/common";

@Component({
    selector: 'app-promo-bar',
    templateUrl: './promo-bar.component.html',
    imports: [
        NgIf
    ],
    styleUrls: ['./promo-bar.component.scss']
})
export class PromoBarComponent implements OnInit, OnDestroy {

  @Input() promoText: string = 'БЕСПЛАТНАЯ доставка и скидка 40% на следующие 3 заказа!';
  @Input() endDate: string = '2025-09-25T23:59:59Z';

  days: number = 0;
  hours: number = 0;
  minutes: number = 0;
  seconds: number = 0;

  private timerId: any;

  ngOnInit(): void {
    if (this.endDate) {
      this.startCountdown(new Date(this.endDate));
    }
  }

  ngOnDestroy(): void {
    clearInterval(this.timerId);
  }

  private startCountdown(end: Date) {
    this.updateTime(end);
    this.timerId = setInterval(() => {
      this.updateTime(end);
    }, 1000);
  }

  private updateTime(end: Date) {
    const now = new Date().getTime();
    const diff = end.getTime() - now;

    if (diff <= 0) {
      clearInterval(this.timerId);
      this.days = this.hours = this.minutes = this.seconds = 0;
      return;
    }

    this.days = Math.floor(diff / (1000 * 60 * 60 * 24));
    this.hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    this.minutes = Math.floor((diff / (1000 * 60)) % 60);
    this.seconds = Math.floor((diff / 1000) % 60);
  }

  pad(value: number): string {
    return value < 10 ? '0' + value : String(value);
  }
}
