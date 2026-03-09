package com.bills.bill_splitter.data;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface GroupMemberRepository extends JpaRepository<GroupMember, Long> {

    Optional<GroupMember> findByReceipt_IdAndNameIgnoreCase(Long receiptId, String name);
}
