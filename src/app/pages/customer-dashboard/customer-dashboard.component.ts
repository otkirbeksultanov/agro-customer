import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { KeycloakProfile } from "keycloak-js";
import { AuthService } from "../../core/services/auth.service";
import { FormsModule } from "@angular/forms";
import { CustomerService } from "../../core/services/customer.service";
import { NgIf } from "@angular/common";
import { ModalComponent } from "../../shared/modal/modal.component";
import { PageBreadcrumbComponent } from '../../shared/components/page-breadcrumb/page-breadcrumb.component';
import { ModalService } from "../../core/services/modal.service";

@Component({
    selector: 'app-customer-dashboard',
    imports: [
        RouterOutlet,
        RouterLink,
        RouterLinkActive,
        FormsModule,
        NgIf,
        ModalComponent,
        PageBreadcrumbComponent
    ],
    templateUrl: './customer-dashboard.component.html',
    styleUrl: './customer-dashboard.component.css'
})
export class CustomerDashboardComponent implements OnInit {
    @ViewChild('cartModal') cartModal!: ModalComponent;

    userProfile: KeycloakProfile | null = null;
    customerProfile: any = null;
    previewImage: string | null = null;
    selectedFile: File | null = null;

    constructor(
        private authService: AuthService,
        private router: Router,
        private customerService: CustomerService,
        private modalService: ModalService
    ) { }

    async ngOnInit() {
        this.userProfile = await this.authService.getUserProfile();

        this.customerService.profile$.subscribe((profile: any) => {
            this.customerProfile = profile;
        });

        this.customerService.getProfile().subscribe();
    }

    openModal() {
        this.previewImage = null;
        this.selectedFile = null;
        this.cartModal.open();
    }

    onFileSelect(event: any) {
        const file = event.target.files[0];
        if (!file) return;

        const validFormats = ['image/jpeg', 'image/png'];
        if (!validFormats.includes(file.type)) {
            this.modalService.showWarning('Допустимые форматы: JPG, PNG', 'Неверный формат');
            return;
        }

        const img = new Image();
        const reader = new FileReader();

        reader.onload = (e: any) => {
            img.src = e.target.result;
            img.onload = () => {
                if (img.width < 300 || img.height < 300) {
                    this.modalService.showWarning('Минимальный размер: 300×300 px', 'Маленькое изображение');
                    return;
                }
                this.previewImage = e.target.result;
                this.selectedFile = file;
            };
        };

        reader.readAsDataURL(file);
    }

    removeSelectedImage() {
        this.previewImage = null;
        this.selectedFile = null;
    }

    confirmUpload() {
        if (!this.selectedFile) {
            this.modalService.showWarning('Выберите изображение перед сохранением', 'Внимание');
            return;
        }

        const formData = new FormData();
        formData.append('avatar', this.selectedFile);

        this.customerService.updateAvatar(formData).subscribe({
            next: () => {
                this.previewImage = null;
                this.cartModal.close();
                this.modalService.showSuccess('Аватар успешно обновлен', 'Успешно');
            },
            error: (err) => {
                console.error('Ошибка при обновлении аватара', err);
                this.modalService.showError('Ошибка при обновлении аватара', 'Ошибка');
            }
        });
    }

    async onLogout() {
        await this.authService.logout();
    }
}

