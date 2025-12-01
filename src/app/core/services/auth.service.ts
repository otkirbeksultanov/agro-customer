import { Injectable } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private keycloakService: KeycloakService) {}

  login(): void {
    this.keycloakService.login();
  }

  logout(): void {
    this.keycloakService.logout(window.location.origin);
  }

  async isAuthenticated(): Promise<boolean> {
    return await this.keycloakService.isLoggedIn();
  }

  async getToken(): Promise<string> {
    return await this.keycloakService.getToken();
  }

  async getUserProfile() {
    return await this.keycloakService.loadUserProfile();
  }

  async getUserRoles(): Promise<string[]> {
    const profile = await this.keycloakService.loadUserProfile();
    return this.keycloakService.getUserRoles();
  }
}
