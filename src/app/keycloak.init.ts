import keycloakConfig from './keycloak.config';
import Keycloak from 'keycloak-js';
import { KeycloakService } from 'keycloak-angular';

export const keycloak = new Keycloak(keycloakConfig);

export function initializeKeycloak(keycloakService: KeycloakService) {
    return async (): Promise<void> => {
        try {
            const authenticated = await keycloakService.init({
                config: keycloakConfig,
                initOptions: {
                    onLoad: 'check-sso',
                    checkLoginIframe: false,
                },
                bearerExcludedUrls: ['/assets'],
            });
            console.log(authenticated ? '✅ Keycloak authenticated' : '⚠️ Not authenticated');
        } catch (error) {
            console.error('❌ Keycloak initialization failed', error);
            throw error;
        }
    };
}
