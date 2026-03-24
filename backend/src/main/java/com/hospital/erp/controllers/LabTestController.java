package com.hospital.erp.controllers;
import com.hospital.erp.models.*;
import com.hospital.erp.repositories.*;
import com.hospital.erp.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;

@RestController @RequestMapping("/api/lab-tests") @RequiredArgsConstructor
public class LabTestController {
    private final LabTestRepository labTestRepo;
    private final PatientRepository patientRepo;
    private final DoctorRepository doctorRepo;

    @GetMapping
    public ResponseEntity<?> getAll(@RequestParam(required=false) String search,
                                    @RequestParam(required=false) String status) {
        List<LabTest> list;
        if (search != null && !search.isBlank()) {
            list = labTestRepo.search(search);
        } else if (status != null && !status.isBlank()) {
            list = labTestRepo.findByStatusOrderByCreatedAtDesc(LabTest.Status.valueOf(status));
        } else {
            list = labTestRepo.findAll();
            list.sort((a,b) -> b.getCreatedAt().compareTo(a.getCreatedAt()));
        }
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return labTestRepo.findById(id)
            .map(ResponseEntity::ok)
            .orElseThrow(() -> new ResourceNotFoundException("Lab test not found: " + id));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody LabTest test) {
        if (test.getPatient() != null && test.getPatient().getId() != null) {
            Patient p = patientRepo.findById(test.getPatient().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
            test.setPatient(p);
        }
        if (test.getDoctor() != null && test.getDoctor().getId() != null) {
            Doctor d = doctorRepo.findById(test.getDoctor().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
            test.setDoctor(d);
        }
        if (test.getRequestDate() == null) test.setRequestDate(LocalDate.now());
        return ResponseEntity.ok(labTestRepo.save(test));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody LabTest updated) {
        LabTest t = labTestRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Lab test not found: " + id));
        if (updated.getTestType() != null) t.setTestType(updated.getTestType());
        if (updated.getPriority() != null) t.setPriority(updated.getPriority());
        if (updated.getStatus() != null) t.setStatus(updated.getStatus());
        if (updated.getResult() != null) t.setResult(updated.getResult());
        if (updated.getNotes() != null) t.setNotes(updated.getNotes());
        if (updated.getResultDate() != null) t.setResultDate(updated.getResultDate());
        return ResponseEntity.ok(labTestRepo.save(t));
    }

    @PutMapping("/{id}/result")
    public ResponseEntity<?> uploadResult(@PathVariable Long id, @RequestBody Map<String,String> body) {
        LabTest t = labTestRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Lab test not found: " + id));
        t.setResult(body.get("result"));
        if (body.get("notes") != null) t.setNotes(body.get("notes"));
        t.setStatus(LabTest.Status.COMPLETED);
        t.setResultDate(LocalDate.now());
        return ResponseEntity.ok(labTestRepo.save(t));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<?> complete(@PathVariable Long id) {
        LabTest t = labTestRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Lab test not found: " + id));
        t.setStatus(LabTest.Status.COMPLETED);
        t.setResultDate(LocalDate.now());
        return ResponseEntity.ok(labTestRepo.save(t));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        labTestRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message","Deleted"));
    }

    @GetMapping("/stats")
    public ResponseEntity<?> stats() {
        return ResponseEntity.ok(Map.of(
            "total",     labTestRepo.count(),
            "requested", labTestRepo.countByStatus(LabTest.Status.REQUESTED),
            "inProgress",labTestRepo.countByStatus(LabTest.Status.IN_PROGRESS),
            "completed", labTestRepo.countByStatus(LabTest.Status.COMPLETED)
        ));
    }
}
