package com.hospital.erp.repositories;
import com.hospital.erp.models.LabTest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface LabTestRepository extends JpaRepository<LabTest, Long> {
    List<LabTest> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    List<LabTest> findByDoctorIdOrderByCreatedAtDesc(Long doctorId);
    List<LabTest> findByStatusOrderByCreatedAtDesc(LabTest.Status status);

    @Query("SELECT t FROM LabTest t WHERE " +
           "LOWER(t.patient.fullName) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(t.testType) LIKE LOWER(CONCAT('%',:q,'%'))")
    List<LabTest> search(String q);

    long countByStatus(LabTest.Status status);
}
