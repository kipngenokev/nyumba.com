package com.nyumba.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

  @Bean
  public OpenAPI nyumbaOpenAPI() {
    return new OpenAPI()
        .info(new Info()
            .title("Nyumba API")
            .version("1.0.0")
            .description("""
                REST API for the Nyumba property marketplace.

                **Auth:** session is a JWT in an httpOnly cookie named `nyumba_session`, set by
                `POST /api/auth/login` (agent) or `POST /api/admin/login` (admin). Protected
                endpoints require the matching role. Use those login endpoints' *Try it out*
                first — the cookie is then sent automatically on subsequent calls.
                """))
        .components(new Components().addSecuritySchemes("session",
            new SecurityScheme()
                .type(SecurityScheme.Type.APIKEY)
                .in(SecurityScheme.In.COOKIE)
                .name("nyumba_session")
                .description("httpOnly session cookie (set on login)")));
  }
}
