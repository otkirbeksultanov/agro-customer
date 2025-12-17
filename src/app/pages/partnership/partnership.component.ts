import {Component, inject, OnInit} from '@angular/core';
import {ModalComponent} from "../../shared/modal/modal.component";
import {NgForOf} from "@angular/common";
import {Router, RouterLink} from "@angular/router";
import {AuthService} from "../../core/services/auth.service";
import {KeycloakService} from "keycloak-angular";

@Component({
  selector: 'app-partnership',
  imports: [
  ],
  templateUrl: './partnership.component.html',
  styleUrl: './partnership.component.css'
})
export class PartnershipComponent implements OnInit {

  private router = inject(Router);
  private keycloak = inject(KeycloakService);
  private authService = inject(AuthService);
  private authenticated = false;

  async ngOnInit() {
    this.authenticated = await this.authService.isAuthenticated();
  }

  toForm() {
    if(this.authenticated) {
      this.router.navigate(['/partnership-form-main'])
    } else {
      this.keycloak.login();
    }
  }

}
