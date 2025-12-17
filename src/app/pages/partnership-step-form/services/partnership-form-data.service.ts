import { Injectable } from '@angular/core';
import {FarmerProfile} from "../../../models/FarmerProfile";

@Injectable({ providedIn: 'root' })
export class PartnershipFormDataService {

  private STORAGE_KEY = 'partnership_form';

  private profileData: FarmerProfile = { officialContactFio: '', contactEmail: '', contactPhone: '', farmName: '', legalStatus: null, iinBin: '', farmAddress: '', bankName: '', ibanNumber: '', isVerified: false, verificationStatus: 'PENDING', description: '', avatarUrl: '' } as FarmerProfile;

  constructor() {
    const saved = sessionStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      this.profileData = { ...this.profileData, ...JSON.parse(saved) };
    }
  }

  isStep1Valid(): boolean {
    return !!(
        this.profileData.officialContactFio &&
        this.profileData.contactEmail &&
        this.profileData.contactPhone &&
        this.profileData.farmName
    );
  }

  isStep2Valid(): boolean {
    return !!(
        this.profileData.legalStatus &&
        this.profileData.iinBin?.length === 12 &&
        this.profileData.farmAddress &&
        this.profileData.bankName &&
        this.profileData.ibanNumber
    );
  }

  update(data: Partial<FarmerProfile>) {
    this.profileData = { ...this.profileData, ...data };
    sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.profileData));
  }

  get(): FarmerProfile {
    return this.profileData;
  }

  clear() {
    this.profileData = {} as FarmerProfile;
    sessionStorage.removeItem(this.STORAGE_KEY);
  }
}
