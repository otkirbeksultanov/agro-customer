import {Component, OnInit} from '@angular/core';
import {Router, RouterOutlet} from "@angular/router";
import {KeycloakProfile} from "keycloak-js";
import {AuthService} from "../../services/auth.service";

@Component({
  selector: 'app-profile-layout',
    imports: [
        RouterOutlet,
        PageBreadcrumbComponent,
        RouterLink,
        RouterLinkActive
    ],
  templateUrl: './profile-layout.component.html',
  styleUrl: './profile-layout.component.css'
})
export class ProfileLayoutComponent  implements OnInit {

  userProfile: KeycloakProfile | null = null;

  constructor(
      private authService: AuthService,
      private router: Router
  ) {}

  async ngOnInit() {
    this.userProfile = await this.authService.getUserProfile();
  }

  async onLogout() {
    await this.authService.logout();
  }
}
