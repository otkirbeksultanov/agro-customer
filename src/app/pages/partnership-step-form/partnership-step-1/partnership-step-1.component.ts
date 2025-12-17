import {Component, OnDestroy, OnInit} from '@angular/core';
import {Router} from "@angular/router";
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {PartnershipFormDataService} from "../services/partnership-form-data.service";
import {KeycloakProfile} from "keycloak-js";
import {AuthService} from "../../../core/services/auth.service";
import { debounceTime, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-partnership-step-1',
  imports: [ReactiveFormsModule],
  templateUrl: './partnership-step-1.component.html',
})
export class PartnershipStep1Component implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  form!: FormGroup;
  userProfile: KeycloakProfile | null = null;

  constructor(
      private fb: FormBuilder,
      private formData: PartnershipFormDataService,
      private router: Router,
      private authService: AuthService
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      officialContactFio: ['', Validators.required],
      contactEmail: [{ value: '' }, Validators.required],
      contactPhone: ['', Validators.required],
      farmName: ['', Validators.required]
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

  next() {
    if (this.form.invalid) return;

    this.formData.update(this.form.getRawValue());
    this.router.navigate(['/partnership-form-legal']);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
