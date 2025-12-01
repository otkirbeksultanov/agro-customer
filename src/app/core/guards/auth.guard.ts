import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { KeycloakService } from 'keycloak-angular';

export const authGuard: CanActivateFn = async (route, state) => {
  const keycloak = inject(KeycloakService);
  const router = inject(Router);

  try {
    const loggedIn = await keycloak.isLoggedIn();

    if (!loggedIn) {
      await keycloak.login({
        redirectUri: location.origin + state.url,
      });
      return false;
    }

    const requiredRoles = route.data?.['roles'] as string[] | undefined;

    if (requiredRoles?.length) {
      const userRoles = keycloak.getUserRoles();

      const hasRole = requiredRoles.some(role => userRoles.includes(role));

      if (!hasRole) {
        console.warn('🚫 Недостаточно прав');
        await router.navigate(['/forbidden']);
        return false;
      }
    }

    return true;
  } catch (err) {
    console.error('❌ Ошибка в authGuard:', err);
    await router.navigate(['/forbidden']);
    return false;
  }
};
