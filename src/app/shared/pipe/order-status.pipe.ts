import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'orderStatus'
})
export class OrderStatusPipe implements PipeTransform {
  transform(status: string): { text: string, class: string } {
    switch (status) {
      case 'CREATED':
        return { text: 'Создан', class: 'active' };
      case 'PROCESSING':
        return { text: 'В обработке', class: 'active' };
      case 'SHIPPED':
        return { text: 'Отправлен', class: 'complete' };
      case 'IN_TRANSIT':
        return { text: 'В пути', class: 'active' };
      case 'DELIVERED':
        return { text: 'Доставлен', class: 'complete' };
      case 'CANCELLED':
        return { text: 'Отменён', class: 'cancel' };
      default:
        return { text: status, class: '' };
    }
  }
}
