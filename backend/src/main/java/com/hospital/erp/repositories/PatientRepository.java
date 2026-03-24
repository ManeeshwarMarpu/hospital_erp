package com.hospital.erp.repositories;
import com.hospital.erp.models.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByPatientCode(String code);
    List<Patient> findByStatus(Patient.Status status);
    List<Patient> findByAssignedDoctorId(Long doctorId);
    List<Patient> findByFullNameContainingIgnoreCase(String name);
    @Query("SELECT COUNT(p) FROM Patient p WHERE p.status='Active'") long countActive();
    @Query("SELECT COUNT(p) FROM Patient p WHERE MONTH(p.registeredAt)=MONTH(CURRENT_DATE) AND YEAR(p.registeredAt)=YEAR(CURRENT_DATE)") long countNewThisMonth();
    @Query("SELECT p FROM Patient p WHERE p.fullName LIKE %:q% OR p.patientCode LIKE %:q% OR p.phone LIKE %:q% OR p.email LIKE %:q%")
    List<Patient> search(@Param("q") String q);
}
