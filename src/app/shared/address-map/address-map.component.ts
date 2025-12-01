import { Component, EventEmitter, NgZone, OnDestroy, OnInit, Output } from '@angular/core';

declare const ymaps: any;

@Component({
  selector: 'app-address-map',
  templateUrl: './address-map.component.html',
  styleUrls: ['./address-map.component.css'],
})
export class AddressMapComponent implements OnInit, OnDestroy {
  map: any;
  addressLabel = 'Определяем адрес...';
  isDragging = false;
  private geocodeTimeout: any = null;
  private waitInterval: any = null;

  @Output() addressSelected = new EventEmitter<{ label: string; latitude: number; longitude: number }>();

  constructor(private zone: NgZone) {}

  ngOnInit(): void {
    this.waitInterval = setInterval(() => {
      if ((window as any).ymaps) {
        clearInterval(this.waitInterval);
        ymaps.ready(() => this.initMap());
      }
    }, 200);
  }

  ngOnDestroy(): void {
    clearInterval(this.waitInterval);
    clearTimeout(this.geocodeTimeout);
    try {
      if (this.map && this.map.events) {
        this.map.events.remove('actionbegin');
        this.map.events.remove('actiontick');
        this.map.events.remove('actionend');
      }
    } catch (e) {
    }
  }

  private initMap(): void {
    const initialCenter: [number, number] = [43.238949, 76.889709];

    this.map = new ymaps.Map('yandex-map', {
      center: initialCenter,
      zoom: 16,
      controls: []
    });

    this.map.events.add('actionbegin', () => {
      this.zone.run(() => {
        this.isDragging = true;
        this.addressLabel = 'Определяем адрес..'
      });
    });

    this.map.events.add('actiontick', () => {
      if (this.isDragging) {
        this.updateAddressDebounced();
      }
    });

    this.map.events.add('actionend', () => {
      this.zone.run(() => {
        this.isDragging = false;
      });
      this.updateAddressDebounced(true);
    });

    this.updateAddressDebounced(true);
  }

  private updateAddressDebounced(force = false): void {
    clearTimeout(this.geocodeTimeout);

    if (force) {
      void this.reverseGeocode();
      return;
    }

    this.geocodeTimeout = setTimeout(() => {
      void this.reverseGeocode();
    }, 350);
  }

  private async reverseGeocode(): Promise<void> {
    if (!this.map) return;

    const center: [number, number] = this.map.getCenter();
    if (!center || center.length < 2) return;

    try {
      const res = await ymaps.geocode(center, { kind: 'house', results: 1 });
      const first = res.geoObjects.get(0);

      const address = first ? first.getAddressLine() : 'Неизвестный адрес';

      this.zone.run(() => {
        this.addressLabel = address;
        this.addressSelected.emit({
          label: address,
          latitude: center[0],
          longitude: center[1]
        });
      });
    } catch (err) {
      console.error('reverseGeocode error:', err);
    }
  }
}
