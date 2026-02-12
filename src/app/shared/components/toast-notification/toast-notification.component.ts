import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Toast, ToastService } from '../../../core/services/toast.service';
import { Observable } from 'rxjs';

@Component({
    selector: 'app-toast-notification',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './toast-notification.component.html',
    styleUrl: './toast-notification.component.scss'
})
export class ToastNotificationComponent implements OnInit {
    toasts$: Observable<Toast[]>;

    constructor(private toastService: ToastService) {
        this.toasts$ = this.toastService.getToasts();
    }

    ngOnInit(): void { }

    removeToast(id: number): void {
        this.toastService.remove(id);
    }

    getIcon(type: string): string {
        switch (type) {
            case 'success': return 'fas fa-check-circle';
            case 'error': return 'fas fa-exclamation-circle';
            case 'info': return 'fas fa-info-circle';
            case 'warning': return 'fas fa-exclamation-triangle';
            default: return 'fas fa-bell';
        }
    }
}
