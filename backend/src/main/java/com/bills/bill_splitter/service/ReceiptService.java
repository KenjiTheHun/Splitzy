package com.bills.bill_splitter.service;

import com.bills.bill_splitter.data.GroupMember;
import com.bills.bill_splitter.data.Receipt;
import com.bills.bill_splitter.data.ReceiptItem;
import com.bills.bill_splitter.data.GroupMemberRepository;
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
        GroupMember leader = new GroupMember(receipt, leaderName);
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
        return receiptItemRepository.save(item);
    }

    @Transactional
    public Optional<ReceiptItem> updateReceiptItem(Long id, String food, BigDecimal cost) {
        return receiptItemRepository.findById(id)
                .map(item -> {
                    if (food != null) item.setFood(food);
                    if (cost != null) item.setCost(cost);
                    return receiptItemRepository.save(item);
                });
    }

    @Transactional
    public boolean deleteReceiptItem(Long id) {
        if (!receiptItemRepository.existsById(id)) {
            return false;
        }
        receiptItemRepository.deleteById(id);
        return true;
    }

    // public Long joinReceiptSessin(Long receiptId){
    //   //check if there is currenlty a sesion and if not then we do something
      
    // }
}
