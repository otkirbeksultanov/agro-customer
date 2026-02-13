import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { AddressDto } from '../../models/AddressDto';
import { AddressService } from '../../core/services/address.service';
import { AddressMapComponent } from "../address-map/address-map.component";
import { FormsModule } from "@angular/forms";
import { CommonModule, NgForOf, NgIf } from "@angular/common";

declare var bootstrap: any;

@Component({
  selector: 'app-address-selector',
  standalone: true,
  templateUrl: './address-selector.component.html',
  imports: [
    AddressMapComponent,
    FormsModule,
    NgIf,
    NgForOf,
    CommonModule
  ],
  styleUrls: ['./address-selector.component.css']
})
export class AddressSelectorComponent implements OnInit {
  @Output() addressSelected = new EventEmitter<AddressDto>();

  addresses: AddressDto[] = [];
  selectedAddressId: number | null = null;

  query: string = '';
  filteredAddresses: AddressDto[] = [];

  tempAddr: Partial<AddressDto> = {};

  constructor(private addressService: AddressService) { }

  ngOnInit() {
    this.loadAddresses();
  }

  loadAddresses() {
    this.addressService.getMyAddresses().subscribe(res => {
      this.addresses = res;
      this.filteredAddresses = [...this.addresses];

      const defaultAddr = this.addresses.find(a => a.default);
      if (defaultAddr) {
        this.selectedAddressId = defaultAddr.id;
        this.addressSelected.emit(defaultAddr);
      }
    });
  }

  filterAddresses() {
    const q = this.query.toLowerCase().trim();
    if (!q) {
      this.filteredAddresses = [...this.addresses];
    } else {
      this.filteredAddresses = this.addresses.filter(a => a.street.toLowerCase().includes(q));
    }
  }

  selectAddress(addr: AddressDto) {
    this.selectedAddressId = addr.id;
    this.addresses.forEach(a => a.default = a.id === addr.id);
  }

  applySelectedAddress() {
    const selected = this.addresses.find(a => a.id === this.selectedAddressId);
    if (!selected) return;

    this.addressService.selectAddress(selected.id).subscribe(() => {
      this.addressSelected.emit(selected);
    });
  }

  onTempAddressSelected(addr: any) {
    console.log("ADDR FROM MAP:", addr);

    this.tempAddr = {
      ...this.tempAddr,
      street: addr.street,
      house: addr.house,
      city: addr.city,
      district: addr.district,
      fullAddress: addr.fullAddress,
      latitude: addr.latitude,
      longitude: addr.longitude
    };
  }

  saveAddress() {
    if (!this.tempAddr.street) return;

    const payload = {
      fullAddress: this.tempAddr.fullAddress,
      city: this.tempAddr.city,
      district: this.tempAddr.district,
      street: this.tempAddr.street,
      house: this.tempAddr.house,
      latitude: this.tempAddr.latitude,
      longitude: this.tempAddr.longitude,

      apartment: this.tempAddr.apartment || null,
      entrance: this.tempAddr.entrance || null,
      floor: this.tempAddr.floor || null,
      notes: this.tempAddr.notes || null,

      isDefault: false
    };

    this.addressService.createAddress(payload).subscribe(() => {
      this.loadAddresses();
      this.tempAddr = {};

      const addModalEl = document.getElementById('addAddressModal');
      const addModal = bootstrap.Modal.getInstance(addModalEl) || new bootstrap.Modal(addModalEl);
      addModal.hide();

      const selectModalEl = document.getElementById('selectAddressModal');
      const selectModal = bootstrap.Modal.getInstance(selectModalEl) || new bootstrap.Modal(selectModalEl);
      selectModal.show();
    });
  }

  getMiniMapUrl(lat: number, lng: number) {
    // Yandex Static Maps are blocked in production. 
    // For a truly free and open static map, consider using a self-hosted OSM static map server or a paid provider like Mapbox.
    // For now returning a placeholder or using a CSS-based representation in HTML.
    return `assets/img/map-placeholder.png`;
  }
}
