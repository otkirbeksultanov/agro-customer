import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageBreadcrumbComponent } from "../../shared/components/page-breadcrumb/page-breadcrumb.component";
import { SupportWidgetService } from '../../core/services/support-widget.service';

interface FaqItem {
  question: string;
  answer: string;
  isOpen?: boolean;
}

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [CommonModule, FormsModule, PageBreadcrumbComponent],
  templateUrl: './support.component.html',
  styleUrl: './support.component.scss'
})
export class SupportComponent implements OnInit {
  faqs: FaqItem[] = [
    {
      question: 'Как оформить заказ?',
      answer: 'Для оформления заказа выберите нужные товары, добавьте их в корзину и перейдите к оформлению, заполнив необходимые данные.',
      isOpen: false
    },
    {
      question: 'Условия доставки',
      answer: 'Мы осуществляем доставку по всему Казахстану. Сроки зависят от вашего региона и выбранного способа доставки.',
      isOpen: false
    },
    {
      question: 'Как стать партнером (фермером)?',
      answer: 'Для регистрации в качестве фермера перейдите в соответствующий раздел и заполните анкету партнера.',
      isOpen: false
    },
    {
      question: 'Способы оплаты',
      answer: 'Мы принимаем банковские карты, оплату через Kaspi.kz и наличными при получении.',
      isOpen: false
    }
  ];

  constructor(private widgetService: SupportWidgetService) { }

  ngOnInit() { }

  toggleFaq(index: number) {
    this.faqs[index].isOpen = !this.faqs[index].isOpen;
  }

  startChat() {
    this.widgetService.openWidget();
  }
}
