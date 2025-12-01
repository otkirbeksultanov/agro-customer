import {AfterViewInit, Component, OnDestroy} from '@angular/core';
import {NgForOf} from "@angular/common";

@Component({
    selector: 'app-category-slider',
    imports: [
        NgForOf
    ],
    templateUrl: './category-slider.component.html',
    styleUrl: './category-slider.component.scss'
})
export class CategorySliderComponent implements AfterViewInit, OnDestroy {

  categories = [
    { title: 'Blueberry', image: 'assets/images/category_img_1.jpg' },
    { title: 'Strawberry', image: 'assets/images/category_img_2.jpg' },
    { title: 'Cabbage', image: 'assets/images/category_img_3.jpg' },
    { title: 'Eggplant', image: 'assets/images/category_img_4.jpg' },
    { title: 'Orange', image: 'assets/images/category_img_5.jpg' },
    { title: 'Apple', image: 'assets/images/category_img_6.jpg' },
    { title: 'Cabbage', image: 'assets/images/category_img_3.jpg' },
    { title: 'Orange', image: 'assets/images/category_img_5.jpg' },
  ];

  ngAfterViewInit() {
    setTimeout(() => {
      if ($('.category_slider').length) {
        $('.category_slider').not('.slick-initialized').slick({
          slidesToShow: 7,
          slidesToScroll: 1,
          autoplay: true,
          autoplaySpeed: 4000,
          dots: false,
          arrows: true,
          nextArrow: '<i class="far fa-angle-right nextArrow"></i>',
          prevArrow: '<i class="far fa-angle-left prevArrow"></i>',
          responsive: [
            { breakpoint: 1200, settings: { slidesToShow: 6 } },
            { breakpoint: 992, settings: { slidesToShow: 4 } },
            { breakpoint: 768, settings: { slidesToShow: 3 } },
            { breakpoint: 576, settings: { slidesToShow: 2, arrows: false } }
          ]
        });
      }
    });
  }

  ngOnDestroy() {
    if ($('.category_slider').hasClass('slick-initialized')) {
      $('.category_slider').slick('unslick');
    }
  }
}
