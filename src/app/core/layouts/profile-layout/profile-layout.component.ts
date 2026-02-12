import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet } from "@angular/router";
import { KeycloakProfile } from "keycloak-js";
import { AuthService } from "../../services/auth.service";
import { CustomerService } from "../../services/customer.service";
import { NgIf, NgClass } from "@angular/common";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { PageBreadcrumbComponent } from "../../../shared/components/page-breadcrumb/page-breadcrumb.component";
import { Subscription } from "rxjs";

@Component({
  selector: 'app-profile-layout',
  imports: [
    RouterOutlet,
    PageBreadcrumbComponent,
    RouterLink,
    RouterLinkActive,
    NgIf,
    NgClass
  ],
  templateUrl: './profile-layout.component.html',
  styleUrl: './profile-layout.component.css'
})
export class ProfileLayoutComponent implements OnInit {

  userProfile: KeycloakProfile | null = null;
  customerProfile: any = null;
  private profileSub: Subscription | undefined;

  constructor(
    private authService: AuthService,
    private router: Router,
    private customerService: CustomerService
  ) { }

  async ngOnInit() {
    this.userProfile = await this.authService.getUserProfile();
    this.profileSub = this.customerService.profile$.subscribe(profile => {
      this.customerProfile = profile;
    });
    this.customerService.getProfile().subscribe();
  }

  ngOnDestroy() {
    if (this.profileSub) {
      this.profileSub.unsubscribe();
    }
  }

  async onLogout() {
    await this.authService.logout();
  }
}
