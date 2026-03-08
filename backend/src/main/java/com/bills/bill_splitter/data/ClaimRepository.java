package com.bills.bill_splitter.data;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ClaimRepository extends JpaRepository<Claim, Long> {

	Optional<Claim> findByReceiptItem_Id(Long receiptItemId);

	void deleteByReceiptItem_Receipt_Id(Long receiptId);
}
