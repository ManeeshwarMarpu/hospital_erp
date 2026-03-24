package com.hospital.erp.controllers;
import com.hospital.erp.exception.ResourceNotFoundException;
import com.hospital.erp.models.*;
import com.hospital.erp.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.*;
import java.util.*;
import org.springframework.transaction.annotation.Transactional; 
@RestController @RequestMapping("/api/appointments")
@CrossOrigin(origins = {"http://localhost:3000","http://localhost:3001"})
@RequiredArgsConstructor
// @Transactional
@org.springframework.transaction.annotation.Transactional
public class AppointmentController {
    private final AppointmentRepository aptRepo;
    private final PatientRepository patientRepo;
    private final DoctorRepository doctorRepo;

    @GetMapping
    public List<Appointment> getAll(
        @RequestParam(required=false) String status,
        @RequestParam(required=false) @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) LocalDate date,
        @RequestParam(required=false) Long doctorId,
        @RequestParam(required=false) Long patientId) {
        if (date != null && doctorId != null) return aptRepo.findByDoctorIdAndAppointmentDate(doctorId, date);
        if (date != null)     return aptRepo.findByAppointmentDate(date);
        if (status != null)   return aptRepo.findByStatus(Appointment.Status.valueOf(status));
        if (doctorId != null) return aptRepo.findByDoctorId(doctorId);
        if (patientId != null) return aptRepo.findByPatientId(patientId);
        return aptRepo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Appointment> getById(@PathVariable Long id) {
        return aptRepo.findById(id).map(ResponseEntity::ok)
            .orElseThrow(() -> new ResourceNotFoundException("Appointment", id));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String,Object> body) {
        try {
            Long patientId = Long.valueOf(body.get("patientId").toString());
            Long doctorId  = Long.valueOf(body.get("doctorId").toString());
            Patient patient = patientRepo.findById(patientId).orElseThrow();
            Doctor  doctor  = doctorRepo.findById(doctorId).orElseThrow();
            long count = aptRepo.count();
            Appointment apt = Appointment.builder()
                .appointmentCode(String.format("APT-%03d", count + 1))
                .patient(patient).doctor(doctor)
                .appointmentDate(LocalDate.parse(body.get("appointmentDate").toString()))
                .appointmentTime(LocalTime.parse(body.get("appointmentTime").toString()))
                .type(Appointment.Type.valueOf(body.getOrDefault("type","Consultation").toString()))
                .status(Appointment.Status.Pending)
                .chiefComplaint(body.getOrDefault("chiefComplaint","").toString())
                .notes(body.getOrDefault("notes","").toString())
                .build();
            return ResponseEntity.ok(aptRepo.save(apt));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Appointment> update(@PathVariable Long id, @RequestBody Map<String,String> body) {
        Appointment a = aptRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Appointment", id));
        if (body.containsKey("status"))   a.setStatus(Appointment.Status.valueOf(body.get("status")));
        if (body.containsKey("diagnosis")) a.setDiagnosis(body.get("diagnosis"));
        if (body.containsKey("notes"))    a.setNotes(body.get("notes"));
        if (body.containsKey("followUpDate") && !body.get("followUpDate").isBlank())
            a.setFollowUpDate(LocalDate.parse(body.get("followUpDate")));
        return ResponseEntity.ok(aptRepo.save(a));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String,String>> delete(@PathVariable Long id) {
        if (!aptRepo.existsById(id)) throw new ResourceNotFoundException("Appointment", id);
        aptRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Appointment deleted"));
    }

    @GetMapping("/today")
    public List<Appointment> today() { return aptRepo.findByAppointmentDate(LocalDate.now()); }

    @GetMapping("/stats")
    public Map<String,Object> stats() {
        LocalDate now = LocalDate.now();
        return Map.of("total", aptRepo.count(), "today", aptRepo.countToday(),
            "pending", aptRepo.countPending(),
            "completedThisMonth", aptRepo.countCompletedByMonth(now.getMonthValue(), now.getYear()));
    }
}
