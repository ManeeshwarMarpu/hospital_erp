package com.hospital.erp.models;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity @Table(name = "users")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 50)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(unique = true, length = 100)
    private String email;

    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;

    /**
     * Stored as a VARCHAR so new role values can be added without
     * altering the DB ENUM. The application-level enum enforces valid values.
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Role role = Role.RECEPTIONIST;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() { this.updatedAt = LocalDateTime.now(); }

    /** Frontend-compatible alias */
    public Boolean getEnabled() { return isActive; }

    public enum Role {
        ADMIN,
        DOCTOR,
        RECEPTIONIST,
        PHARMACIST,
        BILLING_STAFF,
        LAB_STAFF,
        /** Legacy value — kept so old DB rows don't crash on load */
        STAFF
    }
}
