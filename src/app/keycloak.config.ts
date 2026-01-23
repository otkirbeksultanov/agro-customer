import { KeycloakConfig } from 'keycloak-js';

const keycloakConfig: KeycloakConfig = {
    url: 'https://auth.test.traffic.com.kz',
    realm: 'marketplace',
    clientId: 'frontend-client',
};

export default keycloakConfig;
