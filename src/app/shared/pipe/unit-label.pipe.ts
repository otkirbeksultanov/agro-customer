import { Pipe, PipeTransform } from '@angular/core';
import { UnitType } from '../../models/UnitType';

@Pipe({
  name: 'unitLabel',
  standalone: true
})
export class UnitLabelPipe implements PipeTransform {

  private readonly unitLabels: Record<UnitType, string> = {
    [UnitType.PCS]: 'шт',
    [UnitType.KG]: 'кг',
    [UnitType.TON]: 'тонн',
    [UnitType.LITER]: 'литр',
    [UnitType.BOX]: 'коробка',
    [UnitType.PACK]: 'упаковка',
  };

  transform(unit: string | null | undefined): string {
    if (!unit) return '';

    const key = unit as UnitType;

    return this.unitLabels[key] ?? unit;
  }
}
