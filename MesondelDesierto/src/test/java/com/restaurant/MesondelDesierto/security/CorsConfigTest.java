package com.restaurant.MesondelDesierto.security;

import org.junit.jupiter.api.Test;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class CorsConfigTest {
    private static final String FRONTEND = "https://meson.example.test";

    @Test
    void permitsOnlyConfiguredOriginsAndRejectsWildcards() {
        CorsConfiguration cors = mappingsFor(" " + FRONTEND + ", *, https://*.ignored.test");
        assertEquals(FRONTEND, cors.checkOrigin(FRONTEND));
        assertNull(cors.checkOrigin("https://otro.example.test"));
        assertNull(cors.checkOrigin("https://app.ignored.test"));
    }

    @Test
    void acceptsBothLocalOriginsWhenConfigured() {
        CorsConfiguration cors = mappingsFor("http://localhost:8080,http://localhost:4200");
        assertEquals("http://localhost:8080", cors.checkOrigin("http://localhost:8080"));
        assertEquals("http://localhost:4200", cors.checkOrigin("http://localhost:4200"));
    }

    @Test
    void emptyConfigurationDoesNotAllowArbitraryOrigins() {
        assertNull(mappingsFor(" , ").checkOrigin(FRONTEND));
    }

    private CorsConfiguration mappingsFor(String origins) {
        TestCorsRegistry registry = new TestCorsRegistry();
        new CorsConfig(origins).webMvcConfigurer().addCorsMappings(registry);
        return registry.getMapping();
    }

    private static class TestCorsRegistry extends CorsRegistry {
        CorsConfiguration getMapping() {
            return getCorsConfigurations().get("/**");
        }
    }
}
