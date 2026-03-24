package com.hospital.erp.models;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity @Table(name="prescriptions")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Prescription {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="rx_number",unique=true,nullable=false,length=12) private String rxNumber;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="patient_id",nullable=false) private Patient patient;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="doctor_id",nullable=false) private Doctor doctor;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="appointment_id") private Appointment appointment;
    @Column(name="prescription_date",nullable=false) private LocalDate prescriptionDate;
    @Column(columnDefinition="TEXT") private String notes;
    @Enumerated(EnumType.STRING) private Status status = Status.Pending;
    @Column(name="dispensed_at") private LocalDateTime dispensedAt;
    @OneToMany(mappedBy="prescription",cascade=CascadeType.ALL,fetch=FetchType.LAZY)
    @Builder.Default private List<PrescriptionItem> items = new ArrayList<>();
    @Column(name="created_at",updatable=false) private LocalDateTime createdAt = LocalDateTime.now();
    public enum Status { Pending, Dispensed, Cancelled }
}
