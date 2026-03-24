package com.hospital.erp.repositories;
import com.hospital.erp.models.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByPatientId(Long id);
    List<Invoice> findByStatus(Invoice.Status status);
    Optional<Invoice> findByInvoiceNumber(String num);
    @Query("SELECT COALESCE(SUM(i.totalAmount),0) FROM Invoice i WHERE i.status='Paid' AND MONTH(i.invoiceDate)=:m AND YEAR(i.invoiceDate)=:y")
    BigDecimal sumPaidByMonth(@Param("m") int m, @Param("y") int y);
    @Query("SELECT COALESCE(SUM(i.totalAmount-i.paidAmount),0) FROM Invoice i WHERE i.status IN ('Unpaid','Partial')")
    BigDecimal sumOutstanding();
    @Query("SELECT COALESCE(SUM(i.totalAmount),0) FROM Invoice i WHERE i.status='Paid'")
    BigDecimal totalCollected();
    @Query("SELECT MONTH(i.invoiceDate) as month, COALESCE(SUM(i.totalAmount),0) as total FROM Invoice i WHERE i.status='Paid' AND YEAR(i.invoiceDate)=:y GROUP BY MONTH(i.invoiceDate) ORDER BY month")
    List<Object[]> monthlyRevenue(@Param("y") int y);
}
