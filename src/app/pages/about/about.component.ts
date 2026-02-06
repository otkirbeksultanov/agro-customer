import { Component } from '@angular/core';
import { RouterLink } from "@angular/router";
import { PageBreadcrumbComponent } from "../../shared/components/page-breadcrumb/page-breadcrumb.component";

import { CommonModule } from "@angular/common";

@Component({
  selector: 'app-about',
  imports: [
    RouterLink,
    PageBreadcrumbComponent,
    CommonModule
  ],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css'
})
export class AboutComponent {
  testimonials = [
    {
      name: 'Алия Нурмагамбетова',
      role: 'Покупатель',
      image: 'https://randomuser.me/api/portraits/women/44.jpg',
      rating: 5.0,
      comment: 'Очень довольна качеством продуктов! Заказывала молочные изделия и овощи — всё свежее, как будто только с грядки. Радует, что поддерживаем местных фермеров.',
    },
    {
      name: 'Ерлан Сатпаев',
      role: 'Покупатель',
      image: 'https://randomuser.me/api/portraits/men/21.jpg',
      rating: 4.5,
      comment: 'Freshmat дүкенінен жиі тапсырыс беремін. Жеткізу қызметі өте жылдам, ал өнімдер табиғи әрі дәмді. Әсіресе ет өнімдерінің сапасы жоғары. Рахмет!',
    },
    {
      name: 'Мария Иванова',
      role: 'Покупатель',
      image: 'https://randomuser.me/api/portraits/women/68.jpg',
      rating: 5.0,
      comment: 'Прекрасный сервис! Удобно, что можно купить всё в одном месте. Цены приемлемые, а качество намного выше, чем в супермаркетах. Буду заказывать ещё.',
    },
    {
      name: 'Айдос Керімқұлов',
      role: 'Покупатель',
      image: 'https://randomuser.me/api/portraits/men/32.jpg',
      rating: 4.8,
      comment: 'Өте керемет бастама! Ауыл шаруашылығы өнімдерін тікелей өндірушіден алу мүмкіндігі біз үшін өте маңызды. Барлығы жаңа және таза. Сәттілік тілеймін!',
    }
  ];
}
