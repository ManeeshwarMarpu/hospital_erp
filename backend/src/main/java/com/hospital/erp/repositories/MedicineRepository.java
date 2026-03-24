package com.hospital.erp.repositories;
import com.hospital.erp.models.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
public interface MedicineRepository extends JpaRepository<Medicine, Long> {
    Optional<Medicine> findByMedicineCode(String code);
    List<Medicine> findByCategory(String cat);
    List<Medicine> findByNameContainingIgnoreCase(String name);
    @Query("SELECT m FROM Medicine m WHERE m.stockQuantity < m.minimumStock AND m.stockQuantity > 0") List<Medicine> findLowStock();
    @Query("SELECT m FROM Medicine m WHERE m.stockQuantity = 0") List<Medicine> findOutOfStock();
    @Query("SELECT m FROM Medicine m WHERE m.expiryDate <= :date") List<Medicine> findExpiringSoon(LocalDate date);
    @Query("SELECT COUNT(m) FROM Medicine m WHERE m.stockQuantity = 0") long countOutOfStock();
    @Query("SELECT COUNT(m) FROM Medicine m WHERE m.stockQuantity < m.minimumStock AND m.stockQuantity > 0") long countLowStock();
}
