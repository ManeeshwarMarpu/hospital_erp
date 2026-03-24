package com.hospital.erp.controllers;
import com.hospital.erp.exception.ResourceNotFoundException;
import com.hospital.erp.models.*;
import com.hospital.erp.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.*;
import java.util.*;
import org.springframework.transaction.annotation.Transactional; 
@RestController @RequestMapping("/api/prescriptions")
@CrossOrigin(origins = {"http://localhost:3000","http://localhost:3001"})
@RequiredArgsConstructor
// @Transactional
@org.springframework.transaction.annotation.Transactional
public class PrescriptionController {
    private final PrescriptionRepository rxRepo;
    private final PatientRepository patientRepo;
    private final DoctorRepository doctorRepo;
    private final MedicineRepository medRepo;
    private final StockLogRepository stockLogRepo;

    @GetMapping
    public List<Prescription> getAll(@RequestParam(required=false) String status,
                                      @RequestParam(required=false) Long patientId,
                                      @RequestParam(required=false) Long doctorId) {
        if (patientId != null) return rxRepo.findByPatientId(patientId);
        if (doctorId != null)  return rxRepo.findByDoctorId(doctorId);
        if (status != null)    return rxRepo.findByStatus(Prescription.Status.valueOf(status));
        return rxRepo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Prescription> getById(@PathVariable Long id) {
        return rxRepo.findById(id).map(ResponseEntity::ok)
            .orElseThrow(() -> new ResourceNotFoundException("Prescription", id));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String,Object> body) {
        try {
            Patient patient = patientRepo.findById(Long.valueOf(body.get("patientId").toString())).orElseThrow();
            Doctor  doctor  = doctorRepo.findById(Long.valueOf(body.get("doctorId").toString())).orElseThrow();
            long count = rxRepo.count();
            Prescription rx = Prescription.builder()
                .rxNumber(String.format("RX-%03d", count + 1))
                .patient(patient).doctor(doctor)
                .prescriptionDate(LocalDate.now())
                .notes(body.getOrDefault("notes","").toString())
                .status(Prescription.Status.Pending).build();
            return ResponseEntity.ok(rxRepo.save(rx));
        } catch (Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @PutMapping("/{id}/dispense")
    public ResponseEntity<?> dispense(@PathVariable Long id) {
        Prescription rx = rxRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Prescription", id));
        if (rx.getStatus() == Prescription.Status.Dispensed)
            return ResponseEntity.badRequest().body(Map.of("error", "Already dispensed"));
        rx.setStatus(Prescription.Status.Dispensed);
        rx.setDispensedAt(LocalDateTime.now());
        return ResponseEntity.ok(rxRepo.save(rx));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Prescription> cancel(@PathVariable Long id) {
        Prescription rx = rxRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Prescription", id));
        rx.setStatus(Prescription.Status.Cancelled);
        return ResponseEntity.ok(rxRepo.save(rx));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String,String>> delete(@PathVariable Long id) {
        if (!rxRepo.existsById(id)) throw new ResourceNotFoundException("Prescription", id);
        rxRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Prescription deleted"));
    }

    @GetMapping("/stats")
    public Map<String,Object> stats() {
        LocalDate now = LocalDate.now();
        return Map.of("total", rxRepo.count(), "pending", rxRepo.findByStatus(Prescription.Status.Pending).size(),
            "thisMonth", rxRepo.countByMonth(now.getMonthValue(), now.getYear()));
    }
}
