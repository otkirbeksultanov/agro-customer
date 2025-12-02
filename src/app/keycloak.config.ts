import { KeycloakConfig } from 'keycloak-js';

const keycloakConfig: KeycloakConfig = {
    url: 'http://localhost:8081',
    realm: 'farm-market',
    clientId: 'frontend-client',
};

export default keycloakConfig;
