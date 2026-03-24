package com.hospital.erp.models;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity @Table(name="medicines")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Medicine {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="medicine_code",unique=true,nullable=false,length=10) private String medicineCode;
    @NotBlank @Column(nullable=false,length=150) private String name;
    @Column(name="generic_name",length=150) private String genericName;
    @Column(length=100) private String category;
    @Column(length=100) private String manufacturer;
    @Column(length=20) private String unit = "tabs";
    @Column(name="unit_price",precision=10,scale=2) private BigDecimal unitPrice = BigDecimal.ZERO;
    @Column(name="stock_quantity") private Integer stockQuantity = 0;
    @Column(name="minimum_stock") private Integer minimumStock = 50;
    @Column(name="expiry_date") private LocalDate expiryDate;
    @Column(name="batch_number",length=50) private String batchNumber;
    @Column(length=50) private String location;
    @Column(columnDefinition="TEXT") private String description;
    @Column(name="created_at",updatable=false) private LocalDateTime createdAt = LocalDateTime.now();
    @Column(name="updated_at") private LocalDateTime updatedAt = LocalDateTime.now();
    @PreUpdate public void preUpdate(){ this.updatedAt = LocalDateTime.now(); }
    @Transient public String getStatus(){
        if(stockQuantity==null||stockQuantity==0) return "OutOfStock";
        if(stockQuantity<minimumStock) return "Low";
        return "InStock";
    }
}
