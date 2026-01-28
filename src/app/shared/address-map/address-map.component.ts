import { Component, ElementRef, EventEmitter, NgZone, OnDestroy, OnInit, Output, ViewChild, ViewEncapsulation } from '@angular/core';

declare const L: any;

@Component({
  selector: 'app-address-map',
  templateUrl: './address-map.component.html',
  styleUrls: ['./address-map.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class AddressMapComponent implements OnInit, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef;
  
  map: any;
  addressLabel = 'Определяем адрес...';
  isDragging = false;
  private geocodeTimeout: any = null;
  private waitInterval: any = null;
  private resizeObserver: any = null;

  @Output() addressSelected = new EventEmitter<
      {
        fullAddress: string;
        city: string | null;
        district: string | null;
        street: string | null;
        house: string | null;
        latitude: number;
        longitude: number;

        apartment?: string;
        entrance?: string;
        floor?: string;
        notes?: string;
      }
  >();

  constructor(private zone: NgZone) {}

  ngOnInit(): void {
    this.waitInterval = setInterval(() => {
      if ((window as any).L) {
        clearInterval(this.waitInterval);
        this.initMap();
        this.setupResizeObserver();
      }
    }, 200);
  }

  ngOnDestroy(): void {
    clearInterval(this.waitInterval);
    clearTimeout(this.geocodeTimeout);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.map) {
      this.map.remove();
    }
  }

  private setupResizeObserver(): void {
    if (typeof ResizeObserver !== 'undefined' && this.map) {
      this.resizeObserver = new ResizeObserver(() => {
        this.zone.run(() => {
          if (this.map) {
            this.map.invalidateSize();
          }
        });
      });
      this.resizeObserver.observe(this.mapContainer.nativeElement);
    }
  }

  private initMap(): void {
    const initialCenter: [number, number] = [43.238949, 76.889709];

    this.map = L.map(this.mapContainer.nativeElement, {
      center: initialCenter,
      zoom: 16,
      zoomControl: false
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(this.map);

    // Multiple invalidations to catch different stages of modal opening
    [100, 300, 500, 1000].forEach(delay => {
      setTimeout(() => {
        if (this.map) {
          this.map.invalidateSize();
        }
      }, delay);
    });

    this.map.on('movestart', () => {
      this.zone.run(() => {
        this.isDragging = true;
        this.addressLabel = 'Определяем адрес..';
      });
    });

    this.map.on('move', () => {
      if (this.isDragging) {
        this.updateAddressDebounced();
      }
    });

    this.map.on('moveend', () => {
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

    const center = this.map.getCenter();
    if (!center) return;

    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${center.lat}&lon=${center.lng}&zoom=18&addressdetails=1&accept-language=ru`);
      const data = await response.json();

      if (!data || !data.address) {
        this.zone.run(() => {
          this.addressLabel = 'Неизвестный адрес';
          this.addressSelected.emit({
            fullAddress: 'Неизвестный адрес',
            city: null,
            district: null,
            street: null,
            house: null,
            latitude: center.lat,
            longitude: center.lng
          });
        });
        return;
      }

      const addr = data.address;
      const city = addr.city || addr.town || addr.village || addr.hamlet || addr.suburb;
      const district = addr.city_district || addr.district || addr.suburb;
      const street = addr.road;
      const house = addr.house_number;

      const fullAddress = data.display_name;

      this.zone.run(() => {
        this.addressLabel = fullAddress;
        this.addressSelected.emit({
          fullAddress: fullAddress,
          city,
          district,
          street,
          house,
          latitude: center.lat,
          longitude: center.lng
        });
      });

    } catch (err) {
      console.error("reverseGeocode error:", err);
    }
  }
}
