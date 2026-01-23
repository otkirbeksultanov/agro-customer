import { KeycloakConfig } from 'keycloak-js';

const keycloakConfig: KeycloakConfig = {
    url: 'http://localhost:8081',
    realm: 'marketplace',
    clientId: 'frontend-client',
};

export default keycloakConfig;
