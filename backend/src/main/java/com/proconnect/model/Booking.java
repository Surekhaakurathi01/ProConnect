package com.proconnect.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "bookings")
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("user_id")
    @Column(name = "user_id")
    private Long userId;

    @JsonProperty("professional_id")
    @Column(name = "professional_id")
    private Long professionalId;

    @JsonProperty("user_name")
    @Column(name = "user_name", nullable = false)
    private String userName;

    @JsonProperty("user_email")
    @Column(name = "user_email", nullable = false)
    private String userEmail;

    @JsonProperty("professional_name")
    @Column(name = "professional_name", nullable = false)
    private String professionalName;

    @Column(nullable = false)
    private String date;

    @Column(nullable = false)
    private String time;

    @JsonProperty("payment_method")
    @Column(name = "payment_method", nullable = false)
    private String paymentMethod;

    @JsonProperty("payment_status")
    @Column(name = "payment_status", nullable = false)
    private String paymentStatus = "Pending";

    @Column(length = 1000)
    private String notes = "";

    @Column(nullable = false)
    private String status = "Pending";

    @JsonProperty("created_at")
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public Booking() {}

    public Booking(Long userId, Long professionalId, String userName, String userEmail,
                   String professionalName, String date, String time,
                   String paymentMethod, String paymentStatus, String notes, String status) {
        this.userId = userId;
        this.professionalId = professionalId;
        this.userName = userName;
        this.userEmail = userEmail;
        this.professionalName = professionalName;
        this.date = date;
        this.time = time;
        this.paymentMethod = paymentMethod;
        this.paymentStatus = paymentStatus;
        this.notes = notes == null ? "" : notes;
        this.status = status == null ? "Pending" : status;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Long getProfessionalId() { return professionalId; }
    public void setProfessionalId(Long professionalId) { this.professionalId = professionalId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public String getProfessionalName() { return professionalName; }
    public void setProfessionalName(String professionalName) { this.professionalName = professionalName; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
}
