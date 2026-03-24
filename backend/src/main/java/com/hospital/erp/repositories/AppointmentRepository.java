package com.hospital.erp.repositories;
import com.hospital.erp.models.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPatientId(Long id);
    List<Appointment> findByDoctorId(Long id);
    List<Appointment> findByStatus(Appointment.Status status);
    List<Appointment> findByAppointmentDate(LocalDate date);
    List<Appointment> findByAppointmentDateBetween(LocalDate from, LocalDate to);
    List<Appointment> findByDoctorIdAndAppointmentDate(Long doctorId, LocalDate date);
    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.appointmentDate=CURRENT_DATE") long countToday();
    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.status='Pending'") long countPending();
    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.status='Completed' AND MONTH(a.appointmentDate)=:m AND YEAR(a.appointmentDate)=:y")
    long countCompletedByMonth(@Param("m") int m, @Param("y") int y);
}
