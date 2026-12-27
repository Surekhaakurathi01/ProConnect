package com.proconnect.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "portfolio_items")
public class PortfolioItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("professional_id")
    @Column(name = "professional_id", nullable = false)
    private Long professionalId;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String description = "";

    private String image = "";

    @JsonProperty("created_at")
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public PortfolioItem() {}

    public PortfolioItem(Long professionalId, String title, String description, String image) {
        this.professionalId = professionalId;
        this.title = title;
        this.description = description == null ? "" : description;
        this.image = image == null ? "" : image;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getProfessionalId() { return professionalId; }
    public void setProfessionalId(Long professionalId) { this.professionalId = professionalId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public Instant getCreatedAt() { return createdAt; }
}
