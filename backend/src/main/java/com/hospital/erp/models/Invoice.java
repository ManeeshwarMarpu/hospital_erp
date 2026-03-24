package com.hospital.erp.models;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity @Table(name="invoices")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Invoice {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="invoice_number",unique=true,nullable=false,length=15) private String invoiceNumber;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="patient_id",nullable=false) private Patient patient;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="appointment_id") private Appointment appointment;
    @Column(name="consultation_fee",precision=10,scale=2) private BigDecimal consultationFee = BigDecimal.ZERO;
    @Column(name="pharmacy_charges",precision=10,scale=2) private BigDecimal pharmacyCharges = BigDecimal.ZERO;
    @Column(name="lab_charges",precision=10,scale=2) private BigDecimal labCharges = BigDecimal.ZERO;
    @Column(name="other_charges",precision=10,scale=2) private BigDecimal otherCharges = BigDecimal.ZERO;
    @Column(precision=10,scale=2) private BigDecimal discount = BigDecimal.ZERO;
    @Column(precision=10,scale=2) private BigDecimal tax = BigDecimal.ZERO;
    @Column(name="total_amount",nullable=false,precision=10,scale=2) private BigDecimal totalAmount;
    @Column(name="paid_amount",precision=10,scale=2) private BigDecimal paidAmount = BigDecimal.ZERO;
    @Enumerated(EnumType.STRING) @Column(nullable=false) private Status status = Status.Unpaid;
    @Enumerated(EnumType.STRING) @Column(name="payment_method") private PaymentMethod paymentMethod = PaymentMethod.Cash;
    @Column(name="invoice_date",nullable=false) private LocalDate invoiceDate;
    @Column(name="due_date") private LocalDate dueDate;
    @Column(name="paid_at") private LocalDateTime paidAt;
    @Column(columnDefinition="TEXT") private String notes;
    @Column(name="created_at",updatable=false) private LocalDateTime createdAt = LocalDateTime.now();
    @Column(name="updated_at") private LocalDateTime updatedAt = LocalDateTime.now();
    @PreUpdate public void preUpdate(){ this.updatedAt = LocalDateTime.now(); }
    public enum Status { Unpaid, Paid, Partial, Cancelled }
    public enum PaymentMethod { Cash, Card, Insurance, Online, Cheque }
}
