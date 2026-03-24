package com.hospital.erp.models;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity @Table(name="appointments")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Appointment {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="appointment_code",unique=true,nullable=false,length=12) private String appointmentCode;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="patient_id",nullable=false) private Patient patient;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="doctor_id",nullable=false) private Doctor doctor;
    @NotNull @Column(name="appointment_date",nullable=false) private LocalDate appointmentDate;
    @NotNull @Column(name="appointment_time",nullable=false) private LocalTime appointmentTime;
    @Enumerated(EnumType.STRING)
    @Column(columnDefinition="ENUM('Consultation','Follow_up','New_Patient','Emergency','Referral')")
    private Type type = Type.Consultation;
    @Enumerated(EnumType.STRING)
    @Column(columnDefinition="ENUM('Pending','Confirmed','Completed','Cancelled','No_Show')")
    private Status status = Status.Pending;
    @Column(name="chief_complaint",columnDefinition="TEXT") private String chiefComplaint;
    @Column(columnDefinition="TEXT") private String diagnosis;
    @Column(columnDefinition="TEXT") private String notes;
    @Column(name="follow_up_date") private LocalDate followUpDate;
    @Column(name="created_at",updatable=false) private LocalDateTime createdAt = LocalDateTime.now();
    @Column(name="updated_at") private LocalDateTime updatedAt = LocalDateTime.now();
    @PreUpdate public void preUpdate(){ this.updatedAt = LocalDateTime.now(); }
    public enum Type { Consultation, Follow_up, New_Patient, Emergency, Referral }
    public enum Status { Pending, Confirmed, Completed, Cancelled, No_Show }
}
