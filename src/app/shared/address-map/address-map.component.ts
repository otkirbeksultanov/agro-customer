import {
  Component,
  ElementRef,
  EventEmitter,
  NgZone,
  OnDestroy,
  Output,
  ViewChild,
  ViewEncapsulation,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-address-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './address-map.component.html',
  styleUrls: ['./address-map.component.css'],
  encapsulation: ViewEncapsulation.None,
})
export class AddressMapComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef;

  addressLabel = 'Определяем адрес...';
  isDragging = false;
  isLoading = true;
  private geocodeTimeout: any = null;
  private map: any = null;

  @Output() addressSelected = new EventEmitter<{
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
  }>();

  constructor(private zone: NgZone) { }

  ngAfterViewInit(): void {
    this.loadMapLibre().then(() => {
      setTimeout(() => this.initMap(), 50);
    }).catch(err => {
      console.error('Failed to load MapLibre GL:', err);
      this.isLoading = false;
      this.addressLabel = 'Ошибка загрузки карты';
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.geocodeTimeout);
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  /**
   * Dynamically load MapLibre GL JS + CSS from CDN
   */
  private loadMapLibre(): Promise<void> {
    if ((window as any).maplibregl) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      // Load CSS
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css';
      document.head.appendChild(link);

      // Load JS
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load MapLibre GL'));
      document.head.appendChild(script);
    });
  }

  private initMap(): void {
    if (this.map) return;

    const maplibregl = (window as any).maplibregl;
    if (!maplibregl) {
      console.error('MapLibre GL not loaded');
      return;
    }

    const initialCenter: [number, number] = [76.889709, 43.238949]; // [lng, lat] — Almaty

    this.map = new maplibregl.Map({
      container: this.mapContainer.nativeElement,
      style: {
        version: 8,
        sources: {
          'osm-tiles': {
            type: 'raster',
            tiles: [
              'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
              'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
              'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png',
            ],
            tileSize: 256,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          },
        },
        layers: [
          {
            id: 'osm-tiles-layer',
            type: 'raster',
            source: 'osm-tiles',
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center: initialCenter,
      zoom: 15,
      attributionControl: false,
    });

    // Add navigation controls (zoom +/-)
    this.map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    // Add geolocation button
    this.map.addControl(
      new maplibregl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: false,
      }),
      'top-right'
    );

    // Initial resizes to handle modal animations
    const resizeValues = [100, 300, 600, 1000, 2000];
    resizeValues.forEach(delay => {
      setTimeout(() => this.map?.resize(), delay);
    });

    // ResizeObserver for reliable automatic resizing
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        this.zone.run(() => this.map?.resize());
      });
      ro.observe(this.mapContainer.nativeElement);
    }

    this.map.on('load', () => {
      this.zone.run(() => {
        this.isLoading = false;
      });
      this.reverseGeocode();
    });

    this.map.on('dragstart', () => {
      this.zone.run(() => {
        this.isDragging = true;
      });
    });

    this.map.on('dragend', () => {
      this.zone.run(() => {
        this.isDragging = false;
      });
      this.updateAddressDebounced();
    });

    this.map.on('zoomend', () => {
      this.updateAddressDebounced();
    });
  }

  private updateAddressDebounced(): void {
    clearTimeout(this.geocodeTimeout);
    this.geocodeTimeout = setTimeout(() => {
      void this.reverseGeocode();
    }, 400);
  }

  private async reverseGeocode(): Promise<void> {
    if (!this.map) return;

    const center = this.map.getCenter();
    if (!center) return;

    const lat = center.lat;
    const lng = center.lng;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=ru`
      );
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
            latitude: lat,
            longitude: lng,
          });
        });
        return;
      }

      const addr = data.address;
      const city = addr.city || addr.town || addr.village || addr.hamlet || addr.suburb;
      const district = addr.city_district || addr.district || addr.suburb;
      const street = addr.road;
      const house = addr.house_number;

      // Build a clean short address for display
      const parts: string[] = [];
      if (city) parts.push(city);
      if (street) parts.push(street);
      if (house) parts.push(house);
      const shortAddress = parts.length > 0 ? parts.join(', ') : data.display_name;

      const fullAddress = data.display_name;

      this.zone.run(() => {
        this.addressLabel = shortAddress;
        this.addressSelected.emit({
          fullAddress,
          city,
          district,
          street,
          house,
          latitude: lat,
          longitude: lng,
        });
      });
    } catch (err) {
      console.error('reverseGeocode error:', err);
      this.zone.run(() => {
        this.addressLabel = 'Ошибка определения адреса';
      });
    }
  }
}
