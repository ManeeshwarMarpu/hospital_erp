package com.hospital.erp.models;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity @Table(name="stock_logs")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class StockLog {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="medicine_id",nullable=false) private Medicine medicine;
    @Enumerated(EnumType.STRING) @Column(name="change_type",nullable=false) private ChangeType changeType;
    @Column(name="quantity_change",nullable=false) private Integer quantityChange;
    @Column(name="quantity_after",nullable=false) private Integer quantityAfter;
    @Column(length=50) private String reference;
    @Column(columnDefinition="TEXT") private String notes;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="created_by") private User createdBy;
    @Column(name="created_at",updatable=false) private LocalDateTime createdAt = LocalDateTime.now();
    public enum ChangeType { IN, OUT, ADJUSTMENT }
}
