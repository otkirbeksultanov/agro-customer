import { Component, OnInit } from '@angular/core';
import { AuthService } from "../../../core/services/auth.service";
import { Router, RouterLink } from "@angular/router";
import { KeycloakProfile } from "keycloak-js";
import { CustomerService } from "../../../core/services/customer.service";
import { OrderService } from "../../../core/services/order.service";
import { FarmerService } from "../../../core/services/farmer.service";
import { NgIf, NgClass } from "@angular/common";
import { AddressDto } from "../../../models/AddressDto";
import { AddressSelectorComponent } from "../../../shared/address-selector/address-selector.component";
import { LoadingSpinnerComponent } from "../../../shared/components/loading-spinner/loading-spinner.component";

@Component({
    selector: 'app-profile',
    imports: [
        RouterLink,
        NgClass,
        AddressSelectorComponent,
        LoadingSpinnerComponent
    ],
    templateUrl: './profile.component.html',
    styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {

    userProfile: KeycloakProfile | null = null;
    customerProfile: any = null;
    roles: any;
    totalOrders = 0;
    activeOrders = 0;
    deliveredOrders = 0;
    cancelledOrders = 0;
    isLoading = true;

    selectedAddress: any;

    constructor(
        private authService: AuthService,
        private customerService: CustomerService,
        private router: Router,
        private orderService: OrderService,
        private farmerService: FarmerService
    ) { }

    async ngOnInit() {
        this.isLoading = true;
        this.userProfile = await this.authService.getUserProfile();
        this.roles = await this.authService.getUserRoles();
        this.customerService.profile$.subscribe({
            next: (profile) => {
                this.customerProfile = profile;
                if (profile) {
                    this.isLoading = false;
                }
            },
            error: (err) => {
                console.error('Ошибка при загрузке профиля', err);
                this.isLoading = false;
            }
        });

        this.loadOrderStats();
        this.customerService.getProfile().subscribe();
    }

    loadOrderStats() {
        this.orderService.getOrderStats().subscribe({
            next: (res: any) => {
                this.totalOrders = res.total;
                this.activeOrders = res.active;
                this.deliveredOrders = res.delivered;
                this.cancelledOrders = res.cancelled;
            },
            error: (err) => {
                console.error(err);
            }
        });
    }

    async onLogout() {
        await this.authService.logout();
    }

    onFarmerAction() {
        if (this.roles?.includes('FARMER')) {
            window.open('https://vendor.freshmat.kaz-ai.com', '_blank');
        } else {
            this.becomeFarmer();
        }
    }

    becomeFarmer() {
        this.router.navigate(['/partnership']);
    }

    get defaultAddress(): AddressDto | null {
        return this.customerProfile?.addresses?.find((a: AddressDto) => a.default) || null;
    }

    onAddressChosen(addr: AddressDto) {
        this.selectedAddress = addr.street;
    }

    getInitials(): string {
        if (this.customerProfile?.firstName && this.customerProfile?.lastName) {
            return (this.customerProfile.firstName[0] + this.customerProfile.lastName[0]).toUpperCase();
        }
        if (this.userProfile?.email) {
            return this.userProfile.email.substring(0, 2).toUpperCase();
        }
        return 'U';
    }
}
