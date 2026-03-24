package com.hospital.erp.controllers;
import com.hospital.erp.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;
import org.springframework.transaction.annotation.Transactional; 
@RestController @RequestMapping("/api/reports")
@CrossOrigin(origins = {"http://localhost:3000","http://localhost:3001"})
@RequiredArgsConstructor
// @Transactional
@org.springframework.transaction.annotation.Transactional
public class ReportsController {
    private final PatientRepository patientRepo;
    private final DoctorRepository doctorRepo;
    private final AppointmentRepository aptRepo;
    private final InvoiceRepository invoiceRepo;
    private final MedicineRepository medRepo;
    private final PrescriptionRepository rxRepo;

    @GetMapping("/dashboard")
    public Map<String,Object> dashboard() {
        LocalDate now = LocalDate.now();
        return Map.of(
            "totalPatients",   patientRepo.count(),
            "activePatients",  patientRepo.countActive(),
            "totalDoctors",    doctorRepo.count(),
            "todayAppointments", aptRepo.countToday(),
            "pendingAppointments", aptRepo.countPending(),
            "monthlyRevenue",  invoiceRepo.sumPaidByMonth(now.getMonthValue(), now.getYear()),
            "outstandingAmount", invoiceRepo.sumOutstanding(),
            "lowStockCount",   medRepo.countLowStock(),
            "outOfStockCount", medRepo.countOutOfStock()
        );
    }

    @GetMapping("/patients")
    public Map<String,Object> patientStats() {
        return Map.of(
            "total", patientRepo.count(),
            "active", patientRepo.countActive(),
            "inactive", patientRepo.count() - patientRepo.countActive(),
            "newThisMonth", patientRepo.countNewThisMonth()
        );
    }

    @GetMapping("/appointments")
    public Map<String,Object> appointmentStats() {
        LocalDate now = LocalDate.now();
        return Map.of(
            "total", aptRepo.count(),
            "today", aptRepo.countToday(),
            "pending", aptRepo.countPending(),
            "completedThisMonth", aptRepo.countCompletedByMonth(now.getMonthValue(), now.getYear())
        );
    }

    @GetMapping("/revenue")
    public Map<String,Object> revenue() {
        LocalDate now = LocalDate.now();
        return Map.of(
            "monthlyRevenue", invoiceRepo.sumPaidByMonth(now.getMonthValue(), now.getYear()),
            "totalCollected", invoiceRepo.totalCollected(),
            "outstanding", invoiceRepo.sumOutstanding(),
            "totalInvoices", invoiceRepo.count(),
            "monthlyBreakdown", invoiceRepo.monthlyRevenue(now.getYear())
        );
    }

    @GetMapping("/pharmacy")
    public Map<String,Object> pharmacy() {
        LocalDate now = LocalDate.now();
        return Map.of(
            "totalMedicines", medRepo.count(),
            "lowStock", medRepo.countLowStock(),
            "outOfStock", medRepo.countOutOfStock(),
            "expiringSoon", medRepo.findExpiringSoon(now.plusDays(90)).size(),
            "totalPrescriptions", rxRepo.count(),
            "prescriptionsThisMonth", rxRepo.countByMonth(now.getMonthValue(), now.getYear()),
            "pendingPrescriptions", rxRepo.findByStatus(com.hospital.erp.models.Prescription.Status.Pending).size()
        );
    }
}
