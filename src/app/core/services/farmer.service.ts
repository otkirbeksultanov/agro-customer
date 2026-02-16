import { Injectable } from '@angular/core';
import { ApiService } from "./api.service";

@Injectable({
  providedIn: 'root'
})
export class FarmerService {
  constructor(private api: ApiService) {
  }

  createFarmerProfile(formData: FormData) {
    return this.api.post('farmer', formData);
  }

  getAllFarmers() {
    return this.api.get<any[]>('farmer/all');
  }
}
