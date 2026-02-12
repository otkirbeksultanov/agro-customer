import { Component, NgZone, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { KeycloakProfile } from 'keycloak-js';
import { FormsModule } from '@angular/forms';
import { Location, NgForOf, NgIf } from '@angular/common';
import { CustomerService } from '../../../core/services/customer.service';
import { ModalService } from "../../../core/services/modal.service";
import { ToastService } from '../../../core/services/toast.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
    selector: 'app-edit-profile',
    imports: [RouterLink, FormsModule, NgForOf, NgIf, LoadingSpinnerComponent],
    templateUrl: './edit-profile.component.html',
    styleUrl: './edit-profile.component.scss',
})
export class EditProfileComponent implements OnInit {
    regions = [
        { name: 'Алматинская область', key: 'almaty' },
        { name: 'г. Астана', key: 'astana' },
        { name: 'г. Шымкент', key: 'shymkent' },
        { name: 'Карагандинская область', key: 'karaganda' },
        { name: 'Костанайская область', key: 'kostanay' },
        { name: 'Актюбинская область', key: 'aktobe' },
        { name: 'Атырауская область', key: 'atyrau' },
        { name: 'Мангистауская область', key: 'mangystau' },
        { name: 'Павлодарская область', key: 'pavlodar' },
        { name: 'Восточно-Казахстанская область', key: 'east' },
        { name: 'Северо-Казахстанская область', key: 'north' },
        { name: 'Туркестанская область', key: 'south' },
        { name: 'Жамбылская область', key: 'zhambyl' },
        { name: 'Западно-Казахстанская область', key: 'west' },
    ];

    citiesByRegion: { [key: string]: string[] } = {
        almaty: ['Алматы', 'Талдыкорган', 'Капшагай'],
        astana: ['Астана'],
        shymkent: ['Шымкент'],
        karaganda: ['Караганда', 'Темиртау', 'Балхаш'],
        kostanay: ['Костанай', 'Рудный', 'Аркалык'],
        aktobe: ['Актобе'],
        atyrau: ['Атырау'],
        mangystau: ['Актау', 'Жанаозен'],
        pavlodar: ['Павлодар', 'Экибастуз'],
        east: ['Усть-Каменогорск', 'Семей'],
        north: ['Петропавловск'],
        south: ['Туркестан', 'Кентау'],
        zhambyl: ['Тараз'],
        west: ['Уральск', 'Аксай'],
    };

    selectedRegion: string = '';
    selectedCity: string = '';

    userProfile: KeycloakProfile | null = null;
    userRoles: any;
    customerProfile: any;
    message: any;
    isLoading = true;

    constructor(
        private authService: AuthService,
        private router: Router,
        private zone: NgZone,
        private customerService: CustomerService,
        private location: Location,
        private modalService: ModalService,
        private toastService: ToastService
    ) { }

    async ngOnInit() {
        this.userProfile = await this.authService.getUserProfile();
        this.userRoles = await this.authService.getUserRoles();
        this.loadCustomerProfile();

        const state = this.location.getState() as { redirectReason?: string };

        switch (state?.redirectReason) {
            case 'order_incomplete':
                this.message = 'Пожалуйста, заполните профиль, чтобы оформить заказ';
                break;
            case 'cart_checkout':
                this.message = 'Заполните данные для оформления покупки';
                break;
            default:
                this.message = '';
        }

        console.log(this.message);
    }

    async onLogout() {
        await this.authService.logout();
    }

    loadCustomerProfile() {
        this.isLoading = true;
        this.customerService.getProfile().subscribe({
            next: (data) => {
                if (data) {
                    this.customerProfile = data;

                    // Map province name back to region key
                    const region = this.regions.find(r => r.name === data.province);
                    this.selectedRegion = region ? region.key : '';
                    this.selectedCity = data.town || '';

                    // Map default address to flat address field if needed
                    if (!data.address && data.addresses && data.addresses.length > 0) {
                        const defaultAddr = data.addresses.find((a: any) => a.default) || data.addresses[0];
                        this.customerProfile.address = defaultAddr.street;
                    }

                    console.log('Profile loaded:', data);
                    console.log('Mapped region key:', this.selectedRegion);
                    this.isLoading = false;
                } else {
                    console.warn('Профиль пуст');
                    this.customerProfile = {};
                    this.isLoading = false;
                }
            },
            error: (err) => {
                console.error('Ошибка при загрузке профиля:', err);
                this.isLoading = false;
            }
        });
    }

    onRegionChange(regionKey: string) {
        this.selectedRegion = regionKey;
        this.selectedCity = '';
        this.customerProfile.province = regionKey;
        this.customerProfile.town = '';
    }

    onCityChange(city: string) {
        this.selectedCity = city;
        this.customerProfile.town = city;
    }

    get cities(): string[] {
        return this.selectedRegion ? this.citiesByRegion[this.selectedRegion] : [];
    }

    onSubmit() {
        const selectedRegionObj = this.regions.find(r => r.key === this.selectedRegion);

        const payload = {
            ...this.customerProfile,
            province: selectedRegionObj ? selectedRegionObj.name : '',
            town: this.selectedCity,
        };

        this.customerService.updateProfile(payload).subscribe({
            next: (updatedProfile) => {
                this.customerProfile = updatedProfile;
                this.toastService.success('Профиль успешно обновлен!');
                setTimeout(() => {
                    this.router.navigate(['/profile']);
                }, 1500);
            },
            error: (err) => {
                console.error('Ошибка при обновлении профиля', err);
                this.toastService.error('Ошибка при обновлении профиля!');
            },
        });
    }
}
