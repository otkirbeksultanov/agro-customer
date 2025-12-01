import {Component} from '@angular/core';
import {BannerSliderComponent} from "../../core/components/banner-slider/banner-slider.component";
import {CategorySliderComponent} from "../../core/components/category-slider/category-slider.component";
import {PartnersSliderComponent} from "../../core/components/partners-slider/partners-slider.component";

@Component({
    selector: 'app-home',
    imports: [
        BannerSliderComponent,
        CategorySliderComponent,
        PartnersSliderComponent
    ],
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss'
})
export class HomeComponent {
    title = 'Angular Ecommerce Dashboard | TailAdmin';
}
