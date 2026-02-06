import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timeAgo',
  pure: false
})
export class TimeAgoPipe implements PipeTransform {
  transform(value: string | Date | undefined | null): string {
    if (!value) return '';

    const date = new Date(value);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMin < 1) return 'только что';
    if (diffMin < 60) return `${diffMin} ${this.plural(diffMin, ['минута', 'минуты', 'минут'])} назад`;
    if (diffHours < 24) return `${diffHours} ${this.plural(diffHours, ['час', 'часа', 'часов'])} назад`;
    if (diffDays < 7) return `${diffDays} ${this.plural(diffDays, ['день', 'дня', 'дней'])} назад`;

    // если прошло больше недели, показываем дату в формате 11.02.2024 16:54
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  private plural(value: number, words: [string, string, string]): string {
    value = Math.abs(value) % 100;
    const num = value % 10;
    if (value > 10 && value < 20) return words[2];
    if (num > 1 && num < 5) return words[1];
    if (num === 1) return words[0];
    return words[2];
  }
}
