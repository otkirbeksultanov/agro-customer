import { Injectable } from '@angular/core';
import {ApiService} from "./api.service";
import {AddressDto} from "../../models/AddressDto";

@Injectable({
  providedIn: 'root'
})
export class AddressService {
  constructor(private api: ApiService) {
  }

  getMyAddresses() {
    return this.api.get<AddressDto[]>('addresses');
  }

  createAddress(payload: any) {
    return this.api.post('addresses', payload);
  }

  selectAddress(addressId: number) {
    return this.api.patch<AddressDto[]>(`addresses/${addressId}/select`, {});
  }
}
