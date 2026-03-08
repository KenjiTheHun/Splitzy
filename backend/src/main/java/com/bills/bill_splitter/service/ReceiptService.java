package com.bills.bill_splitter.service;

import com.bills.bill_splitter.data.GroupMember;
import com.bills.bill_splitter.data.GroupMemberRepository;
import com.bills.bill_splitter.data.Receipt;
import com.bills.bill_splitter.data.ReceiptItem;
import com.bills.bill_splitter.data.ReceiptItemRepository;
import com.bills.bill_splitter.data.ReceiptRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class ReceiptService {

    private final ReceiptRepository receiptRepository;
    private final ReceiptItemRepository receiptItemRepository;
    private final GroupMemberRepository groupMemberRepository;

    public ReceiptService(ReceiptRepository receiptRepository, ReceiptItemRepository receiptItemRepository, GroupMemberRepository groupMemberRepository) {
        this.receiptRepository = receiptRepository;
        this.receiptItemRepository = receiptItemRepository;
        this.groupMemberRepository = groupMemberRepository;
    }

    @Transactional(readOnly = true)
    public List<Receipt> findAllReceipts() {
        return receiptRepository.findAllWithItems();
    }

    @Transactional(readOnly = true)
    public Optional<Receipt> findReceiptById(Long id) {
        return receiptRepository.findById(id);
    }

    @Transactional
    public Receipt addReceipt(String name, String leaderName) {
        Receipt receipt = new Receipt(name);
        receipt = receiptRepository.save(receipt);

        if (leaderName == null || leaderName.trim().isBlank()) {
            throw new IllegalArgumentException("Leader name is required.");
        }
        String trimmedLeaderName = leaderName.trim();
        GroupMember leader = new GroupMember(receipt, trimmedLeaderName);
        leader = groupMemberRepository.save(leader);

        receipt.setGroupLeader(leader);
        receipt.getGroupMembers().add(leader);
        return receiptRepository.save(receipt);
    }

    @Transactional
    public boolean deleteReceipt(Long id) {
        if (!receiptRepository.existsById(id)) {
            return false;
        }
        receiptRepository.deleteById(id);
        return true;
    }

    @Transactional(readOnly = true)
    public List<ReceiptItem> findReceiptItemsByReceiptId(Long receiptId) {
        return receiptItemRepository.findByReceipt_Id(receiptId);
    }

    @Transactional(readOnly = true)
    public Optional<ReceiptItem> findReceiptItemById(Long id) {
        return receiptItemRepository.findById(id);
    }

    @Transactional
    public ReceiptItem addReceiptItem(Long receiptId, String food, BigDecimal cost) {
        Receipt receipt = receiptRepository.findById(receiptId)
                .orElseThrow(() -> new IllegalArgumentException("Receipt not found: " + receiptId));
        ReceiptItem item = new ReceiptItem(receipt, food, cost);
        ReceiptItem savedItem = receiptItemRepository.save(item);
        recalculateTotal(receiptId);
        return savedItem;
    }

    @Transactional
    public Optional<ReceiptItem> updateReceiptItem(Long id, String food, BigDecimal cost) {
        return receiptItemRepository.findById(id)
                .map(item -> {
                    if (food != null) item.setFood(food);
                    if (cost != null) item.setCost(cost);
                    ReceiptItem savedItem = receiptItemRepository.save(item);
                    recalculateTotal(savedItem.getReceiptId());
                    return savedItem;
                });
    }

    @Transactional
    public boolean deleteReceiptItem(Long id) {
        Optional<ReceiptItem> existingItem = receiptItemRepository.findById(id);
        if (existingItem.isEmpty()) {
            return false;
        }

        Long receiptId = existingItem.get().getReceiptId();
        receiptItemRepository.deleteById(id);
        recalculateTotal(receiptId);
        return true;
    }

    private void recalculateTotal(Long receiptId) {
        Receipt receipt = receiptRepository.findById(receiptId)
                .orElseThrow(() -> new IllegalArgumentException("Receipt not found: " + receiptId));

        BigDecimal itemsTotal = receiptItemRepository.findByReceipt_Id(receiptId).stream()
                .map(ReceiptItem::getCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal total = itemsTotal.add(receipt.getTax()).add(receipt.getTip());

        receipt.setTotal(total);
        receiptRepository.save(receipt);
    }

    // public Long joinReceiptSessin(Long receiptId){
    //   //check if there is currenlty a sesion and if not then we do something
      
    // }

    @Transactional
    public GroupMember joinSession(Long receiptId, String name, boolean isVegan, boolean isVegetarian) {
        Receipt receipt = receiptRepository.findById(receiptId)
                .orElseThrow(() -> new IllegalArgumentException("Receipt not found: " + receiptId));

        if (name == null) {
            throw new IllegalArgumentException("Name is required to join session.");
        }

        String trimmedName = name.trim();
        if (trimmedName.isBlank()) {
            throw new IllegalArgumentException("Name is required to join session.");
        }

        Optional<GroupMember> existing = groupMemberRepository.findByReceipt_IdAndName(receiptId, trimmedName);
        if (existing.isPresent()) {
            return existing.get();
        }

        GroupMember member = new GroupMember(receipt, trimmedName);
        member.setVegan(isVegan);
        member.setVegetarian(isVegetarian);
        return groupMemberRepository.save(member);
    }

}
