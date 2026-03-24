package com.hospital.erp.models;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity @Table(name="patients")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Patient {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="patient_code",unique=true,nullable=false,length=10) private String patientCode;
    @NotBlank @Column(name="full_name",nullable=false,length=100) private String fullName;
    @Column(name="date_of_birth") private LocalDate dateOfBirth;
    @Enumerated(EnumType.STRING) private Gender gender;
    @Column(name="blood_type",length=5) private String bloodType;
    @Column(length=20) private String phone;
    @Email @Column(length=100) private String email;
    @Column(columnDefinition="TEXT") private String address;
    @Column(length=80) private String city;
    @Column(name="emergency_contact",length=100) private String emergencyContact;
    @Column(name="emergency_phone",length=20) private String emergencyPhone;
    @Column(name="medical_history",columnDefinition="TEXT") private String medicalHistory;
    @Column(columnDefinition="TEXT") private String allergies;
    @Column(name="current_medications",columnDefinition="TEXT") private String currentMedications;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="assigned_doctor_id") private Doctor assignedDoctor;
    @Enumerated(EnumType.STRING) @Column(nullable=false) private Status status = Status.Active;
    @Column(name="registered_at",updatable=false) private LocalDateTime registeredAt = LocalDateTime.now();
    @Column(name="updated_at") private LocalDateTime updatedAt = LocalDateTime.now();
    @PreUpdate public void preUpdate(){ this.updatedAt = LocalDateTime.now(); }
    public enum Gender { Male, Female, Other }
    public enum Status { Active, Inactive }
}
