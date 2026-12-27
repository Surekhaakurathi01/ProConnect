package com.proconnect.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "support_tickets")
public class SupportTicket {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("user_id")
    @Column(name = "user_id")
    private Long userId;

    @JsonProperty("user_name")
    @Column(name = "user_name", nullable = false)
    private String userName;

    @JsonProperty("user_email")
    @Column(name = "user_email")
    private String userEmail = "";

    @Column(nullable = false, length = 1500)
    private String issue;

    @Column(nullable = false)
    private String status = "Pending";

    @JsonProperty("resolution_note")
    @Column(name = "resolution_note", length = 1000)
    private String resolutionNote = "";

    @JsonProperty("created_at")
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @JsonProperty("resolved_at")
    @Column(name = "resolved_at")
    private Instant resolvedAt;

    public SupportTicket() {}

    public SupportTicket(Long userId, String userName, String userEmail, String issue, String status, Instant resolvedAt) {
        this.userId = userId;
        this.userName = userName;
        this.userEmail = userEmail == null ? "" : userEmail;
        this.issue = issue;
        this.status = status == null ? "Pending" : status;
        this.resolvedAt = resolvedAt;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public String getIssue() { return issue; }
    public void setIssue(String issue) { this.issue = issue; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getResolutionNote() { return resolutionNote; }
    public void setResolutionNote(String resolutionNote) { this.resolutionNote = resolutionNote; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
}
