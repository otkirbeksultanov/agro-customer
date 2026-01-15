import { KeycloakConfig } from 'keycloak-js';

const keycloakConfig: KeycloakConfig = {
    url: 'http://auth.test.traffic.com.kz:8888',
    realm: 'marketplace',
    clientId: 'frontend-client',
};

export default keycloakConfig;
