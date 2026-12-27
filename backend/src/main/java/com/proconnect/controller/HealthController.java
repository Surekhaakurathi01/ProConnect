package com.proconnect.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {
    private final boolean geminiEnabled;

    public HealthController(@Value("${proconnect.gemini.api-key:}") String geminiApiKey) {
        this.geminiEnabled = geminiApiKey != null && !geminiApiKey.isBlank();
    }

    @GetMapping
    public Map<String, Object> health() {
        return Map.of(
                "status", "ok",
                "service", "proconnect-spring-boot-backend",
                "timestamp", Instant.now().toString(),
                "features", Map.of(
                        "geminiAI", geminiEnabled,
                        "database", "H2 (Spring Data JPA)"
                )
        );
    }
}
