package com.bills.bill_splitter.data;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ClaimRepository extends JpaRepository<Claim, Long> {

	List<Claim> findByReceiptItem_Id(Long receiptItemId);

	Optional<Claim> findByReceiptItem_IdAndGroupMember_Id(Long receiptItemId, Long groupMemberId);

	void deleteByReceiptItem_Receipt_Id(Long receiptId);
}
