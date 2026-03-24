package com.hospital.erp.repositories;
import com.hospital.erp.models.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByDoctorCode(String code);
    List<Doctor> findByStatus(Doctor.Status status);
    List<Doctor> findBySpecialization(String spec);
    List<Doctor> findByFullNameContainingIgnoreCase(String name);
    boolean existsByEmail(String email);
    @Query("SELECT COUNT(d) FROM Doctor d WHERE d.status = 'Active'") long countActive();
    @Query("SELECT d FROM Doctor d WHERE d.availabilityDays LIKE %:day%") List<Doctor> findByAvailableDay(String day);
}
