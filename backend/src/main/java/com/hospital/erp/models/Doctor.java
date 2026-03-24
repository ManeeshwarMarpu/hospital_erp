package com.hospital.erp.models;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity @Table(name="doctors")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Doctor {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="doctor_code",unique=true,nullable=false,length=10) private String doctorCode;
    @NotBlank @Column(name="full_name",nullable=false,length=100) private String fullName;
    @Column(length=100) private String specialization;
    @Column(length=200) private String qualification;
    @Column(length=20) private String phone;
    @Email @Column(unique=true,length=100) private String email;
    @Column(name="availability_days",length=100) private String availabilityDays;
    @Column(name="experience_years") private Integer experienceYears = 0;
    @Column(precision=3,scale=2) private BigDecimal rating = new BigDecimal("4.50");
    @Column(name="consultation_fee",precision=10,scale=2) private BigDecimal consultationFee = new BigDecimal("150.00");
    @Column(columnDefinition="TEXT") private String bio;
    @Enumerated(EnumType.STRING)
    @Column(nullable=false, columnDefinition="ENUM('Active','Inactive','On_Leave')")
    private Status status = Status.Active;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id") private User user;
    @Column(name="created_at",updatable=false) private LocalDateTime createdAt = LocalDateTime.now();
    @Column(name="updated_at") private LocalDateTime updatedAt = LocalDateTime.now();
    @PreUpdate public void preUpdate(){ this.updatedAt = LocalDateTime.now(); }
    public enum Status { Active, Inactive, On_Leave }
}
