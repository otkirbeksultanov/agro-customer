import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomerService } from "../../../core/services/customer.service";
import {NgClass, NgIf} from "@angular/common";
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
    imports: [
        ReactiveFormsModule,
        NgIf,
        NgClass
    ],
  styleUrls: ['./change-password.component.scss']
})
export class ChangePasswordComponent implements OnInit {
  passwordForm!: FormGroup;
  loading = false;

  showOldPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private toastService: ToastService
  ) { }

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
      this.toastService.error('Пароли не совпадают');
      return;
    }

    this.loading = true;

    this.customerService.changePassword({ oldPassword, newPassword, confirmPassword })
      .subscribe({
        next: () => {
          this.toastService.success('Пароль успешно изменён');
          this.passwordForm.reset();
        },
        error: (err) => {
          this.toastService.error(err.error || 'Ошибка при изменении пароля');
        },
        complete: () => this.loading = false
      });
  }
}
