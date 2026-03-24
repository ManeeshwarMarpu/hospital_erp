package com.hospital.erp.controllers;
import com.hospital.erp.exception.ResourceNotFoundException;
import com.hospital.erp.models.Doctor;
import com.hospital.erp.repositories.DoctorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import org.springframework.transaction.annotation.Transactional; 
@RestController @RequestMapping("/api/doctors")
@CrossOrigin(origins = {"http://localhost:3000","http://localhost:3001"})
@RequiredArgsConstructor
// @Transactional
@org.springframework.transaction.annotation.Transactional
public class DoctorController {
    private final DoctorRepository doctorRepo;

    @GetMapping
    public List<Doctor> getAll(@RequestParam(required=false) String search,
                                @RequestParam(required=false) String status,
                                @RequestParam(required=false) String specialization) {
        if (search != null && !search.isBlank()) return doctorRepo.findByFullNameContainingIgnoreCase(search);
        if (status != null) return doctorRepo.findByStatus(Doctor.Status.valueOf(status));
        if (specialization != null) return doctorRepo.findBySpecialization(specialization);
        return doctorRepo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Doctor> getById(@PathVariable Long id) {
        return doctorRepo.findById(id).map(ResponseEntity::ok)
            .orElseThrow(() -> new ResourceNotFoundException("Doctor", id));
    }

    @PostMapping
    public ResponseEntity<Doctor> create(@RequestBody Doctor doctor) {
        long count = doctorRepo.count();
        doctor.setDoctorCode(String.format("D%03d", count + 1));
        return ResponseEntity.ok(doctorRepo.save(doctor));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Doctor> update(@PathVariable Long id, @RequestBody Doctor update) {
        Doctor d = doctorRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Doctor", id));
        d.setFullName(update.getFullName()); d.setSpecialization(update.getSpecialization());
        d.setQualification(update.getQualification()); d.setPhone(update.getPhone());
        d.setAvailabilityDays(update.getAvailabilityDays()); d.setExperienceYears(update.getExperienceYears());
        d.setConsultationFee(update.getConsultationFee()); d.setStatus(update.getStatus());
        d.setBio(update.getBio()); d.setRating(update.getRating());
        return ResponseEntity.ok(doctorRepo.save(d));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String,String>> delete(@PathVariable Long id) {
        if (!doctorRepo.existsById(id)) throw new ResourceNotFoundException("Doctor", id);
        doctorRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Doctor deleted successfully"));
    }

    @GetMapping("/available")
    public List<Doctor> available(@RequestParam(required=false) String day) {
        if (day != null) return doctorRepo.findByAvailableDay(day);
        return doctorRepo.findByStatus(Doctor.Status.Active);
    }

    @GetMapping("/stats")
    public Map<String,Object> stats() {
        return Map.of("total", doctorRepo.count(), "active", doctorRepo.countActive());
    }
}
