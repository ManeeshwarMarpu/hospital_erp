package com.hospital.erp.controllers;
import com.hospital.erp.exception.ResourceNotFoundException;
import com.hospital.erp.models.*;
import com.hospital.erp.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import org.springframework.transaction.annotation.Transactional;
@RestController @RequestMapping("/api/patients")
@CrossOrigin(origins = {"http://localhost:3000","http://localhost:3001"})
@RequiredArgsConstructor
// @Transactional
@org.springframework.transaction.annotation.Transactional
public class PatientController {
    private final PatientRepository patientRepo;
    private final DoctorRepository doctorRepo;

    @GetMapping
    public List<Patient> getAll(@RequestParam(required=false) String search,
                                 @RequestParam(required=false) String status) {
        if (search != null && !search.isBlank()) return patientRepo.search(search.trim());
        if (status != null) return patientRepo.findByStatus(Patient.Status.valueOf(status));
        return patientRepo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Patient> getById(@PathVariable Long id) {
        return patientRepo.findById(id).map(ResponseEntity::ok)
            .orElseThrow(() -> new ResourceNotFoundException("Patient", id));
    }

    @PostMapping
    public ResponseEntity<Patient> create(@RequestBody Patient patient) {
        long count = patientRepo.count();
        patient.setPatientCode(String.format("P%03d", count + 1));
        if (patient.getAssignedDoctor() != null && patient.getAssignedDoctor().getId() != null) {
            Doctor doc = doctorRepo.findById(patient.getAssignedDoctor().getId()).orElse(null);
            patient.setAssignedDoctor(doc);
        }
        return ResponseEntity.ok(patientRepo.save(patient));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Patient> update(@PathVariable Long id, @RequestBody Patient update) {
        Patient p = patientRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Patient", id));
        p.setFullName(update.getFullName()); p.setPhone(update.getPhone());
        p.setEmail(update.getEmail()); p.setAddress(update.getAddress());
        p.setCity(update.getCity()); p.setBloodType(update.getBloodType());
        p.setDateOfBirth(update.getDateOfBirth()); p.setGender(update.getGender());
        p.setMedicalHistory(update.getMedicalHistory()); p.setAllergies(update.getAllergies());
        p.setCurrentMedications(update.getCurrentMedications());
        p.setEmergencyContact(update.getEmergencyContact()); p.setEmergencyPhone(update.getEmergencyPhone());
        p.setStatus(update.getStatus());
        if (update.getAssignedDoctor() != null && update.getAssignedDoctor().getId() != null)
            p.setAssignedDoctor(doctorRepo.findById(update.getAssignedDoctor().getId()).orElse(null));
        return ResponseEntity.ok(patientRepo.save(p));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String,String>> delete(@PathVariable Long id) {
        if (!patientRepo.existsById(id)) throw new ResourceNotFoundException("Patient", id);
        patientRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Patient deleted successfully"));
    }

    @GetMapping("/stats")
    public Map<String,Object> stats() {
        return Map.of("total", patientRepo.count(), "active", patientRepo.countActive(),
            "newThisMonth", patientRepo.countNewThisMonth());
    }

    @GetMapping("/by-doctor/{doctorId}")
    public List<Patient> byDoctor(@PathVariable Long doctorId) {
        return patientRepo.findByAssignedDoctorId(doctorId);
    }
}
