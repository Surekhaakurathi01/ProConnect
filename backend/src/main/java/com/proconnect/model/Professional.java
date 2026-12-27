package com.proconnect.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "professionals")
public class Professional {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("user_id")
    @Column(name = "user_id")
    private Long userId;

    @Column(nullable = false)
    private String name;

    @Column(unique = true)
    private String email;

    @Column(nullable = false)
    private String profession;

    private String qualification = "";
    private String experience = "";
    private String price = "₹1000/session";
    private Double rating = 4.8;
    private String phone = "";
    private String image = "";

    @JsonProperty("created_at")
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public Professional() {}

    public Professional(Long userId, String name, String email, String profession,
                        String qualification, String experience, String price,
                        Double rating, String phone, String image) {
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.profession = profession;
        this.qualification = qualification == null ? "" : qualification;
        this.experience = experience == null ? "" : experience;
        this.price = (price == null || price.isBlank()) ? "₹1000/session" : price;
        this.rating = rating == null ? 4.8 : rating;
        this.phone = phone == null ? "" : phone;
        this.image = image == null ? "" : image;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getProfession() { return profession; }
    public void setProfession(String profession) { this.profession = profession; }
    public String getQualification() { return qualification; }
    public void setQualification(String qualification) { this.qualification = qualification; }
    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }
    public String getPrice() { return price; }
    public void setPrice(String price) { this.price = price; }
    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public Instant getCreatedAt() { return createdAt; }
}
