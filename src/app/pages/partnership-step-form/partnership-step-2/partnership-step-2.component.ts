import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from "@angular/common";
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { PartnershipFormDataService } from '../services/partnership-form-data.service';
import { LegalStatus } from "../../../models/FarmerProfile";
import { Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-partnership-step-2',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './partnership-step-2.component.html',
  styleUrl: './partnership-step-2.component.css'
})

export class PartnershipStep2Component implements OnInit, OnDestroy {

  form!: FormGroup;
  legalStatusEnum = LegalStatus;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private formData: PartnershipFormDataService,
    private router: Router
  ) { }

  ngOnInit() {
    this.form = this.fb.group({
      legalStatus: [null, Validators.required],
      iinBin: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(12)]],
      farmAddress: ['', Validators.required],
      bankName: ['', Validators.required],
      ibanNumber: ['', Validators.required]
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
  }

  next() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.router.navigate(['/partnership-form-documents']);
  }

  back() {
    this.router.navigate(['/partnership-form-main']);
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
