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
        return { text: 'Отправлен', class: 'active' };
      case 'IN_SORTING_CENTER':
        return { text: 'На сортировке', class: 'active' };
      case 'IN_TRANSIT':
        return { text: 'В пути', class: 'active' };
      case 'DELIVERED':
        return { text: 'Доставлен', class: 'complete' };
      case 'COMPLETED':
        return { text: 'Завершён', class: 'complete' };
      case 'CANCELLED':
        return { text: 'Отменён', class: 'cancel' };
      case 'WAITING_FOR_HARVEST':
        return { text: 'Ожидает урожая', class: 'active' };
      case 'READY_FOR_PICKUP':
        return { text: 'Готов к выдаче', class: 'active' };
      default:
        return { text: status, class: '' };
    }
  }
}

