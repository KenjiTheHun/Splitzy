package com.bills.bill_splitter.data;

import org.springframework.data.jpa.repository.JpaRepository;

public interface GroupMemberRepository extends JpaRepository<GroupMember, Long> {
    GroupMember findByGroupMemberId(Long memberId);
}
