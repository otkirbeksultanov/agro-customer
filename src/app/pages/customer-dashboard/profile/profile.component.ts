import {Component, OnInit} from '@angular/core';
import {AuthService} from "../../../core/services/auth.service";
import {Router, RouterLink} from "@angular/router";
import {KeycloakProfile} from "keycloak-js";
import {CustomerService} from "../../../core/services/customer.service";
import {OrderService} from "../../../core/services/order.service";
import {FarmerService} from "../../../core/services/farmer.service";
import {NgIf} from "@angular/common";
import {AddressDto} from "../../../models/AddressDto";

@Component({
    selector: 'app-profile',
    imports: [
        RouterLink,
        NgIf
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

    constructor(
        private authService: AuthService,
        private customerService: CustomerService,
        private router: Router,
        private orderService: OrderService,
        private farmerService: FarmerService
    ) {}

    async ngOnInit() {
        this.userProfile = await this.authService.getUserProfile();
        this.roles = await this.authService.getUserRoles();
        this.customerService.profile$.subscribe({
            next: (profile) => {
                this.customerProfile = profile;
            },
            error: (err) => {
                console.error('Ошибка при загрузке профиля', err);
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
            window.location.href = 'http://localhost:4201';
        } else {
            this.becomeFarmer();
        }
    }

    becomeFarmer() {
        this.farmerService.createFarmerProfile().subscribe({
            next: (res) => {
                console.log(res);
            },
            error: (err) => {
                console.error(err);
            }
        })
    }

    get defaultAddress(): AddressDto | null {
        return this.customerProfile?.addresses?.find((a: AddressDto) => a.default) || null;
    }
}
