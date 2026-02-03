import { Component, ElementRef, EventEmitter, NgZone, OnDestroy, OnInit, Output, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import * as L from 'leaflet';

// Fix for default marker icons in Leaflet
const iconRetinaUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png';
const iconUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
const shadowUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';

(L.Marker.prototype as any).options.icon = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

@Component({
  selector: 'app-address-map',
  templateUrl: './address-map.component.html',
  styleUrls: ['./address-map.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class AddressMapComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef;
  
  map: L.Map | null = null;
  addressLabel = 'Определяем адрес...';
  isDragging = false;
  private geocodeTimeout: any = null;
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
    // OnInit is too early for DOM manipulation usually, but we can set up non-DOM things here
  }

  ngAfterViewInit(): void {
    // Wait a tiny bit for animations/modal to settle
    setTimeout(() => {
      this.initMap();
      this.setupResizeObserver();
    }, 100);
  }

  ngOnDestroy(): void {
    clearTimeout(this.geocodeTimeout);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.map) {
      this.map.remove();
      this.map = null;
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
    if (this.map) return;

    const container = this.mapContainer.nativeElement;
    console.log("Map container height:", container.offsetHeight);

    const initialCenter: L.LatLngExpression = [43.238949, 76.889709];

    this.map = L.map(this.mapContainer.nativeElement, {
      center: initialCenter,
      zoom: 16,
      zoomControl: false
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(this.map);

    // Add marker to initial center to help verify visibility
    L.marker(initialCenter).addTo(this.map);
    console.log("Marker added at initial center");

    // Initial invalidation to ensure tiles load correctly in modal
    setTimeout(() => {
        if (this.map) {
          this.map.invalidateSize();
        }
    }, 10);

    // Multiple invalidations to catch different stages of modal opening
    [300, 600, 1000, 2000].forEach(delay => {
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
