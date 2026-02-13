import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from "@angular/router";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { PartnershipFormDataService } from "../services/partnership-form-data.service";
import { KeycloakProfile } from "keycloak-js";
import { AuthService } from "../../../core/services/auth.service";
import { debounceTime, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

import { AddressMapComponent } from "../../../shared/address-map/address-map.component";

@Component({
  selector: 'app-partnership-step-1',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, AddressMapComponent],
  templateUrl: './partnership-step-1.component.html',
  styleUrl: './partnership-step-1.component.css'
})
export class PartnershipStep1Component implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  form!: FormGroup;
  userProfile: KeycloakProfile | null = null;
  showMapModal = false;

  constructor(
    private fb: FormBuilder,
    private formData: PartnershipFormDataService,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.form = this.fb.group({
      officialContactFio: ['', Validators.required],
      contactEmail: [{ value: '' }, Validators.required],
      contactPhone: ['', Validators.required],
      farmName: ['', Validators.required],
      address: [null, Validators.required]
    });

    const saved = this.formData.get();
    this.form.patchValue(saved, { emitEvent: false });

    this.form.valueChanges
      .pipe(
        debounceTime(400),
        takeUntil(this.destroy$)
      )
      .subscribe(value => {
        this.formData.update(value);
      });

    this.setEmailFromProfile();
  }

  async setEmailFromProfile() {
    this.userProfile = await this.authService.getUserProfile();

    if (!this.form.get('contactEmail')?.value) {
      this.form.patchValue(
        { contactEmail: this.userProfile?.email },
        { emitEvent: false }
      );
    }
  }

  toggleMap() {
    this.showMapModal = !this.showMapModal;
  }

  onAddressSelected(address: any) {
    this.form.patchValue({
      address: address
    });
  }

  get selectedAddressText(): string {
    const addr = this.form.get('address')?.value;
    return addr ? addr.fullAddress : 'Адрес не выбран';
  }

  next() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.formData.update(this.form.getRawValue());
    this.router.navigate(['/partnership-form-legal']);
  }

  onPhoneInput(event: any) {
    let input = event.target.value;

    // Remove all non-digits
    let digits = input.replace(/\D/g, '');

    // If it starts with 8, change to 7
    if (digits.startsWith('8')) {
      digits = '7' + digits.substring(1);
    }

    // If it doesn't start with 7, prepend 7
    if (digits && !digits.startsWith('7')) {
      digits = '7' + digits;
    }

    // Always ensure it starts with 7 if not empty
    if (!digits && input.includes('+')) {
      digits = '7';
    }

    // Limit to 11 digits (7 + 10 digits)
    digits = digits.substring(0, 11);

    // Format: +7 777 777 77 77
    let formatted = '';
    if (digits.length > 0) {
      formatted += '+7';
      if (digits.length > 1) {
        formatted += ' ' + digits.substring(1, 4);
      }
      if (digits.length > 4) {
        formatted += ' ' + digits.substring(4, 7);
      }
      if (digits.length > 7) {
        formatted += ' ' + digits.substring(7, 9);
      }
      if (digits.length > 9) {
        formatted += ' ' + digits.substring(9, 11);
      }
    }

    this.form.patchValue({ contactPhone: formatted }, { emitEvent: false });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
