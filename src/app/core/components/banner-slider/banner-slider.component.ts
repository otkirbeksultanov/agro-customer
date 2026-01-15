import {AfterViewInit, Component, OnDestroy} from '@angular/core';
import {RouterLink} from "@angular/router";

@Component({
    selector: 'app-banner-slider',
    imports: [
        RouterLink
    ],
    templateUrl: './banner-slider.component.html',
    styleUrl: './banner-slider.component.scss'
})
export class BannerSliderComponent implements AfterViewInit, OnDestroy {

  ngAfterViewInit() {
    setTimeout(() => {
      if ($('.banner_slider').length) {
        $('.banner_slider').not('.slick-initialized').slick({
          slidesToShow: 1,
          slidesToScroll: 1,
          autoplay: true,
          autoplaySpeed: 4000,
          dots: true,
          arrows: false,
        });
      }
    });
  }

  ngOnDestroy() {
    if ($('.banner_slider').hasClass('slick-initialized')) {
      $('.banner_slider').slick('unslick');
    }
  }
}
