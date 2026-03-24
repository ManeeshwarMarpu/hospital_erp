package com.hospital.erp.repositories;
import com.hospital.erp.models.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    List<Prescription> findByPatientId(Long id);
    List<Prescription> findByDoctorId(Long id);
    List<Prescription> findByStatus(Prescription.Status status);
    Optional<Prescription> findByRxNumber(String rxNumber);
    @Query("SELECT COUNT(p) FROM Prescription p WHERE MONTH(p.prescriptionDate)=:m AND YEAR(p.prescriptionDate)=:y")
    long countByMonth(@Param("m") int m, @Param("y") int y);
}
