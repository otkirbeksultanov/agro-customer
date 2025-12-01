import {AfterViewInit, Component} from '@angular/core';

@Component({
    selector: 'app-partners-slider',
    imports: [],
    templateUrl: './partners-slider.component.html',
    styleUrl: './partners-slider.component.scss'
})
export class PartnersSliderComponent implements AfterViewInit {

  ngAfterViewInit() {
    ($('.marquee_animi') as any).marquee({
      speed: 70,
      delayBeforeStart: 0,
      direction: 'left',
      duplicated: true,
      pauseOnHover: true
    });
  }
}
