package com.bills.bill_splitter.service;

import com.bills.bill_splitter.data.GroupMember;
import com.bills.bill_splitter.data.Receipt;
import com.bills.bill_splitter.data.ReceiptItem;
import com.bills.bill_splitter.data.GroupMemberRepository;
import com.bills.bill_splitter.data.ReceiptItemRepository;
import com.bills.bill_splitter.data.ReceiptRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.messaging.simp.SimpMessagingTemplate;


import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class ReceiptService {

    private final ReceiptRepository receiptRepository;
    private final ReceiptItemRepository receiptItemRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final SimpMessagingTemplate socket;


    public ReceiptService(ReceiptRepository receiptRepository, ReceiptItemRepository receiptItemRepository, GroupMemberRepository groupMemberRepository, SimpMessagingTemplate socket) {
        this.receiptRepository = receiptRepository;
        this.receiptItemRepository = receiptItemRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.socket = socket;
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
        ReceiptItem savedItem = receiptItemRepository.save(item);
        recalculateTotal(receiptId);
        sendThroughSocket(receiptId.toString(),savedItem.getId().toString(), food, cost, "false");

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
                    sendThroughSocket(savedItem.getReceiptId().toString(), savedItem.getId().toString(), food, cost, "false");
                    return savedItem;
                  }
                );
    }

    @Transactional
    public boolean deleteReceiptItem(Long id) {
        Optional<ReceiptItem> existingItem = receiptItemRepository.findById(id);
        if (existingItem.isEmpty()) {
            return false;
        }

        Long receiptId = existingItem.get().getReceiptId();
        sendThroughSocket(receiptId.toString(), id.toString(), "name", existingItem.get().getCost(), "true");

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

    @Transactional
    public void updateReceiptTaxAndTip(Long receiptId, BigDecimal tax, BigDecimal tip) {
        Receipt receipt = receiptRepository.findById(receiptId)
                .orElseThrow(() -> new IllegalArgumentException("Receipt not found: " + receiptId));
        receipt.setTax(tax);
        receipt.setTip(tip);
        recalculateTotal(receiptId);
    }

    private void sendThroughSocket(String receiptId, String receiptItemId, String food, BigDecimal cost, String delete) {
        String destination = "/topic/app";
        String payload = receiptId + "::" + food + "::" + cost.toString() + "::" + receiptItemId + "::" + delete;
        socket.convertAndSend(destination, payload);
    }
}
