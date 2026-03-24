package com.hospital.erp.controllers;
import com.hospital.erp.exception.ResourceNotFoundException;
import com.hospital.erp.models.*;
import com.hospital.erp.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;
import org.springframework.transaction.annotation.Transactional; 
@RestController @RequestMapping("/api/medicines")
@CrossOrigin(origins = {"http://localhost:3000","http://localhost:3001"})
@RequiredArgsConstructor
// @Transactional
@org.springframework.transaction.annotation.Transactional
public class MedicineController {
    private final MedicineRepository medRepo;
    private final StockLogRepository stockLogRepo;

    @GetMapping
    public List<Medicine> getAll(@RequestParam(required=false) String search,
                                  @RequestParam(required=false) String category) {
        if (search != null && !search.isBlank()) return medRepo.findByNameContainingIgnoreCase(search);
        if (category != null) return medRepo.findByCategory(category);
        return medRepo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Medicine> getById(@PathVariable Long id) {
        return medRepo.findById(id).map(ResponseEntity::ok)
            .orElseThrow(() -> new ResourceNotFoundException("Medicine", id));
    }

    @PostMapping
    public ResponseEntity<Medicine> create(@RequestBody Medicine med) {
        long count = medRepo.count();
        med.setMedicineCode(String.format("M%03d", count + 1));
        Medicine saved = medRepo.save(med);
        if (saved.getStockQuantity() != null && saved.getStockQuantity() > 0) {
            StockLog log = StockLog.builder().medicine(saved).changeType(StockLog.ChangeType.IN)
                .quantityChange(saved.getStockQuantity()).quantityAfter(saved.getStockQuantity())
                .notes("Initial stock").build();
            stockLogRepo.save(log);
        }
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Medicine> update(@PathVariable Long id, @RequestBody Medicine update) {
        Medicine m = medRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Medicine", id));
        m.setName(update.getName()); m.setGenericName(update.getGenericName());
        m.setCategory(update.getCategory()); m.setManufacturer(update.getManufacturer());
        m.setUnit(update.getUnit()); m.setUnitPrice(update.getUnitPrice());
        m.setMinimumStock(update.getMinimumStock()); m.setExpiryDate(update.getExpiryDate());
        m.setBatchNumber(update.getBatchNumber()); m.setLocation(update.getLocation());
        return ResponseEntity.ok(medRepo.save(m));
    }

    @PutMapping("/{id}/stock")
    public ResponseEntity<Medicine> updateStock(@PathVariable Long id, @RequestBody Map<String,Object> body) {
        Medicine m = medRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Medicine", id));
        int newQty = Integer.parseInt(body.get("quantity").toString());
        int change = newQty - m.getStockQuantity();
        StockLog.ChangeType type = change > 0 ? StockLog.ChangeType.IN : change < 0 ? StockLog.ChangeType.OUT : StockLog.ChangeType.ADJUSTMENT;
        m.setStockQuantity(newQty);
        Medicine saved = medRepo.save(m);
        StockLog log = StockLog.builder().medicine(saved).changeType(type)
            .quantityChange(change).quantityAfter(newQty)
            .notes(body.getOrDefault("notes","Manual update").toString()).build();
        stockLogRepo.save(log);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String,String>> delete(@PathVariable Long id) {
        if (!medRepo.existsById(id)) throw new ResourceNotFoundException("Medicine", id);
        medRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Medicine deleted"));
    }

    @GetMapping("/low-stock")  public List<Medicine> lowStock()  { return medRepo.findLowStock(); }
    @GetMapping("/out-of-stock") public List<Medicine> outOfStock(){ return medRepo.findOutOfStock(); }
    @GetMapping("/expiring")   public List<Medicine> expiring()  { return medRepo.findExpiringSoon(LocalDate.now().plusDays(90)); }

    @GetMapping("/{id}/stock-history")
    public List<StockLog> stockHistory(@PathVariable Long id) {
        return stockLogRepo.findByMedicineIdOrderByCreatedAtDesc(id);
    }

    @GetMapping("/stats")
    public Map<String,Object> stats() {
        return Map.of("total", medRepo.count(), "lowStock", medRepo.countLowStock(),
            "outOfStock", medRepo.countOutOfStock(), "expiringSoon", medRepo.findExpiringSoon(LocalDate.now().plusDays(90)).size());
    }
}
