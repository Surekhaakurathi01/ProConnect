package com.proconnect.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "chat_messages")
public class ChatMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("session_id")
    @Column(name = "session_id", nullable = false)
    private String sessionId = "default";

    @Column(nullable = false)
    private String sender;

    @Column(nullable = false, length = 4000)
    private String message;

    @Column(nullable = false)
    private String language = "en";

    @JsonProperty("created_at")
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public ChatMessage() {}

    public ChatMessage(String sessionId, String sender, String message, String language) {
        this.sessionId = sessionId;
        this.sender = sender;
        this.message = message;
        this.language = language;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getSessionId() { return sessionId; }
    public String getSender() { return sender; }
    public String getMessage() { return message; }
    public String getLanguage() { return language; }
    public Instant getCreatedAt() { return createdAt; }
}
