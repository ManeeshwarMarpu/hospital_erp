package com.hospital.erp.controllers;
import com.hospital.erp.exception.ResourceNotFoundException;
import com.hospital.erp.models.*;
import com.hospital.erp.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import org.springframework.transaction.annotation.Transactional; 
@RestController @RequestMapping("/api/invoices")
@CrossOrigin(origins = {"http://localhost:3000","http://localhost:3001"})
@RequiredArgsConstructor
// @Transactional
@org.springframework.transaction.annotation.Transactional
public class InvoiceController {
    private final InvoiceRepository invoiceRepo;
    private final PatientRepository patientRepo;
    private final AppointmentRepository aptRepo;

    @GetMapping
    public List<Invoice> getAll(@RequestParam(required=false) String status,
                                 @RequestParam(required=false) Long patientId) {
        if (patientId != null) return invoiceRepo.findByPatientId(patientId);
        if (status != null) return invoiceRepo.findByStatus(Invoice.Status.valueOf(status));
        return invoiceRepo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Invoice> getById(@PathVariable Long id) {
        return invoiceRepo.findById(id).map(ResponseEntity::ok)
            .orElseThrow(() -> new ResourceNotFoundException("Invoice", id));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String,Object> body) {
        try {
            Long patientId = Long.valueOf(body.get("patientId").toString());
            Patient patient = patientRepo.findById(patientId).orElseThrow();
            BigDecimal consult  = new BigDecimal(body.getOrDefault("consultationFee","0").toString());
            BigDecimal pharmacy = new BigDecimal(body.getOrDefault("pharmacyCharges","0").toString());
            BigDecimal lab      = new BigDecimal(body.getOrDefault("labCharges","0").toString());
            BigDecimal other    = new BigDecimal(body.getOrDefault("otherCharges","0").toString());
            BigDecimal discount = new BigDecimal(body.getOrDefault("discount","0").toString());
            BigDecimal total    = consult.add(pharmacy).add(lab).add(other).subtract(discount);
            long count = invoiceRepo.count();
            Invoice inv = Invoice.builder()
                .invoiceNumber(String.format("INV-%03d", count + 1))
                .patient(patient).consultationFee(consult).pharmacyCharges(pharmacy)
                .labCharges(lab).otherCharges(other).discount(discount).totalAmount(total)
                .status(Invoice.Status.Unpaid)
                .paymentMethod(Invoice.PaymentMethod.valueOf(body.getOrDefault("paymentMethod","Cash").toString()))
                .invoiceDate(LocalDate.now())
                .dueDate(LocalDate.now().plusDays(7))
                .notes(body.getOrDefault("notes","").toString())
                .build();
            if (body.containsKey("appointmentId") && body.get("appointmentId") != null) {
                Long aptId = Long.valueOf(body.get("appointmentId").toString());
                aptRepo.findById(aptId).ifPresent(inv::setAppointment);
            }
            return ResponseEntity.ok(invoiceRepo.save(inv));
        } catch (Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @PutMapping("/{id}/pay")
    public ResponseEntity<Invoice> markPaid(@PathVariable Long id, @RequestBody(required=false) Map<String,String> body) {
        Invoice inv = invoiceRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Invoice", id));
        inv.setStatus(Invoice.Status.Paid); inv.setPaidAmount(inv.getTotalAmount()); inv.setPaidAt(LocalDateTime.now());
        if (body != null && body.containsKey("paymentMethod"))
            inv.setPaymentMethod(Invoice.PaymentMethod.valueOf(body.get("paymentMethod")));
        return ResponseEntity.ok(invoiceRepo.save(inv));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Invoice> update(@PathVariable Long id, @RequestBody Map<String,String> body) {
        Invoice inv = invoiceRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Invoice", id));
        if (body.containsKey("status")) inv.setStatus(Invoice.Status.valueOf(body.get("status")));
        if (body.containsKey("notes"))  inv.setNotes(body.get("notes"));
        return ResponseEntity.ok(invoiceRepo.save(inv));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String,String>> delete(@PathVariable Long id) {
        if (!invoiceRepo.existsById(id)) throw new ResourceNotFoundException("Invoice", id);
        invoiceRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Invoice deleted"));
    }

    @GetMapping("/stats")
    public Map<String,Object> stats() {
        LocalDate now = LocalDate.now();
        return Map.of(
            "monthlyRevenue", invoiceRepo.sumPaidByMonth(now.getMonthValue(), now.getYear()),
            "outstanding", invoiceRepo.sumOutstanding(),
            "totalCollected", invoiceRepo.totalCollected(),
            "totalInvoices", invoiceRepo.count()
        );
    }

    @GetMapping("/revenue/monthly")
    public List<Map<String,Object>> monthlyRevenue() {
        int year = LocalDate.now().getYear();
        List<Object[]> rows = invoiceRepo.monthlyRevenue(year);
        List<Map<String,Object>> result = new ArrayList<>();
        for (Object[] row : rows)
            result.add(Map.of("month", row[0], "total", row[1]));
        return result;
    }
}
