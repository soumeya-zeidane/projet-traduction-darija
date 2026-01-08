package ma.translate.jakarta.hello;

import jakarta.security.enterprise.authentication.mechanism.http.BasicAuthenticationMechanismDefinition;

@BasicAuthenticationMechanismDefinition(
        realmName = "TranslateRealm"
)
public class SecurityConfig {
}
