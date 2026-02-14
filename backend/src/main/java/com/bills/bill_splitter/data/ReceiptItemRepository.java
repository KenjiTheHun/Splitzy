package com.bills.bill_splitter.data;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReceiptItemRepository extends JpaRepository<ReceiptItem, Long> {

    List<ReceiptItem> findByReceipt_Id(Long receiptId);
}
