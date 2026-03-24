package com.hospital.erp.models;
import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name="prescription_items")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class PrescriptionItem {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="prescription_id",nullable=false) private Prescription prescription;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="medicine_id",nullable=false) private Medicine medicine;
    @Column(length=100) private String dosage;
    @Column(length=100) private String frequency;
    @Column(length=50) private String duration;
    private Integer quantity = 1;
    @Column(columnDefinition="TEXT") private String instructions;
}
