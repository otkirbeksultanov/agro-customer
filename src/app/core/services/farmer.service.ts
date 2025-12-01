import { Injectable } from '@angular/core';
import {ApiService} from "./api.service";

@Injectable({
  providedIn: 'root'
})
export class FarmerService {
  constructor(private api: ApiService) {
  }

  createFarmerProfile() {
    return this.api.post('customer/create-farmer-profile', {});
  }
}
