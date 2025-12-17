import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PartnershipFormDataService } from '../services/partnership-form-data.service';
import {FarmerService} from "../../../core/services/farmer.service";

@Component({
  selector: 'app-partnership-step-3',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './partnership-step-3.component.html',
  styleUrl: './partnership-step-3.component.css'
})
export class PartnershipStep3Component implements OnInit {

  form!: FormGroup;

  constructor(
      private fb: FormBuilder,
      private formData: PartnershipFormDataService,
      private router: Router,
      private farmerService: FarmerService
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      regCertificateFile: [null, Validators.required],
      idDocumentFile: [null, Validators.required],
      qualityDocsFiles: [null]
    });
  }

  onFileChange(event: any, controlName: string, multiple = false) {
    const files = multiple ? event.target.files : event.target.files[0];
    this.form.get(controlName)?.setValue(files);
  }

  back() {
    this.router.navigate(['/partnership-form-legal']);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const fullProfile = this.formData.get();
    const fd = new FormData();

    fd.append(
        'data',
        new Blob([JSON.stringify(fullProfile)], { type: 'application/json' })
    );

    fd.append('regCertificateFile', this.form.value.regCertificateFile);
    fd.append('idDocumentFile', this.form.value.idDocumentFile);

    const qualityFiles = this.form.value.qualityDocsFiles;
    if (qualityFiles) {
      Array.from(qualityFiles as File[]).forEach(f =>
          fd.append('qualityDocsFiles', f)
      );
    }

    this.farmerService.createFarmerProfile(fd).subscribe({
      next: () => {
        this.formData.clear();
        this.router.navigate(['/success']);
      }
    });
  }
}
