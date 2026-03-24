package com.hospital.erp.models;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity @Table(name="lab_tests")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class LabTest {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;

    @ManyToOne(fetch=FetchType.LAZY)
    @JoinColumn(name="patient_id",nullable=false)
    private Patient patient;

    @ManyToOne(fetch=FetchType.LAZY)
    @JoinColumn(name="doctor_id",nullable=false)
    private Doctor doctor;

    @Column(name="test_type",nullable=false,length=100) private String testType;
    @Column(length=20) private String priority = "Normal";
    @Enumerated(EnumType.STRING)
    @Column(nullable=false) private Status status = Status.REQUESTED;
    @Column(name="request_date") private LocalDate requestDate = LocalDate.now();
    @Column(name="result_date") private LocalDate resultDate;
    @Column(columnDefinition="TEXT") private String result;
    @Column(columnDefinition="TEXT") private String notes;
    @Column(name="created_at",updatable=false) private LocalDateTime createdAt = LocalDateTime.now();
    @Column(name="updated_at") private LocalDateTime updatedAt = LocalDateTime.now();
    @PreUpdate public void preUpdate(){ this.updatedAt=LocalDateTime.now(); }

    public enum Status { REQUESTED, IN_PROGRESS, COMPLETED, CANCELLED }
}
