import {Component, Input, OnDestroy, OnInit} from '@angular/core';
import {NgForOf} from "@angular/common";

@Component({
  selector: 'app-product-gallery',
  imports: [
    NgForOf
  ],
  templateUrl: './product-gallery.component.html',
  styleUrl: './product-gallery.component.css'
})

export class ProductGalleryComponent implements OnInit, OnDestroy {
  @Input() images: string[] = [];

  currentIndex = 0;
  intervalId: any;

  ngOnInit() {
    this.startAutoPlay();
  }

  ngOnDestroy() {
    this.stopAutoPlay();
  }

  startAutoPlay() {
    this.intervalId = setInterval(() => {
      this.nextImage();
    }, 2000);
  }

  stopAutoPlay() {
    clearInterval(this.intervalId);
  }

  nextImage() {
    this.currentIndex = (this.currentIndex + 1) % this.images.length;
  }

  selectImage(index: number) {
    this.currentIndex = index;
    this.stopAutoPlay();
  }
}
