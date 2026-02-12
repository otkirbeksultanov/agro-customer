import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageBreadcrumbComponent } from "../../shared/components/page-breadcrumb/page-breadcrumb.component";

interface FaqItem {
  question: string;
  answer: string;
  isOpen: boolean;
}

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [CommonModule, PageBreadcrumbComponent],
  templateUrl: './support.component.html',
  styleUrl: './support.component.scss'
})
export class SupportComponent {
  faqs: FaqItem[] = [
    {
      question: 'Как заказать товар на Freshmat?',
      answer: 'Для заказа товара выберите нужные продукты в каталоге, добавьте их в корзину и перейдите к оформлению. Вам потребуется указать адрес доставки и выбрать способ оплаты. После подтверждения заказа фермер получит уведомление и приступит к подготовке.',
      isOpen: false
    },
    {
      question: 'Как осуществляется доставка?',
      answer: 'Доставка осуществляется либо самими фермерами, либо через наши партнерские логистические службы. При оформлении заказа вы увидите доступные варианты и сроки доставки для вашего региона.',
      isOpen: false
    },
    {
      question: 'Можно ли вернуть товар?',
      answer: 'Поскольку мы работаем со свежими продуктами, возврат возможен только в момент получения, если товар не соответствует качеству или описанию. Пожалуйста, проверяйте продукты при курьере.',
      isOpen: false
    },
    {
      question: 'Как стать продавцом на платформе?',
      answer: 'Чтобы стать продавцом, нажмите кнопку "Стать партнером" в верхнем меню или в подвале сайта. Заполните анкету, прикрепите необходимые документы, и после верификации вы сможете выставлять свои товары.',
      isOpen: false
    },
    {
      question: 'Безопасны ли онлайн-платежи?',
      answer: 'Да, все платежи проходят через защищенные банковские шлюзы. Мы используем современные протоколы шифрования и не храним полные данные ваших карт на наших серверах.',
      isOpen: false
    },
    {
      question: 'В каких регионах работает доставка?',
      answer: 'На данный момент мы активно работаем во всех крупных городах Казахстана. Мы постоянно расширяем сеть наших фермеров-партнеров, чтобы свежие продукты были доступны даже в отдаленных районах.',
      isOpen: false
    },
    {
      question: 'Какие способы оплаты поддерживаются?',
      answer: 'Вы можете оплатить заказ онлайн с помощью банковских карт (Visa, Mastercard, Kaspi QR), а также наличными при получении (если данный способ предусмотрен конкретным продавцом).',
      isOpen: false
    }
  ];

  toggleFaq(index: number): void {
    // Optional: Close others
    this.faqs.forEach((item, i) => {
      if (i !== index) item.isOpen = false;
    });

    this.faqs[index].isOpen = !this.faqs[index].isOpen;
  }
}
