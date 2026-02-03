import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {CustomerService} from "../../../core/services/customer.service";
import {NgIf} from "@angular/common";

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  imports: [
    ReactiveFormsModule,
    NgIf
  ],
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent implements OnInit {
  passwordForm!: FormGroup;
  loading = false;
  errorMessage = '';
  successMessage = '';
  
  showOldPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  constructor(private fb: FormBuilder, private customerService: CustomerService) {}

  ngOnInit() {
    this.passwordForm = this.fb.group({
      oldPassword: ['', Validators.required],
      newPassword: ['', Validators.required],
      confirmPassword: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.passwordForm.invalid) return;

    const { oldPassword, newPassword, confirmPassword } = this.passwordForm.value;

    if (newPassword !== confirmPassword) {
      this.errorMessage = 'Пароли не совпадают';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.customerService.changePassword({ oldPassword, newPassword, confirmPassword })
        .subscribe({
          next: () => {
            this.successMessage = 'Пароль успешно изменён';
            this.passwordForm.reset();
          },
          error: (err) => {
            this.errorMessage = err.error || 'Ошибка при изменении пароля';
          },
          complete: () => this.loading = false
        });
  }
}
