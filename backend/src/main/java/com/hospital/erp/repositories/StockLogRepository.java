package com.hospital.erp.repositories;
import com.hospital.erp.models.StockLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface StockLogRepository extends JpaRepository<StockLog, Long> {
    List<StockLog> findByMedicineIdOrderByCreatedAtDesc(Long medicineId);
}
