package com.bills.bill_splitter.service;

import com.bills.bill_splitter.data.Claim;
import com.bills.bill_splitter.data.ClaimRepository;
import com.bills.bill_splitter.data.GroupMember;
import com.bills.bill_splitter.data.GroupMemberRepository;
import com.bills.bill_splitter.data.Receipt;
import com.bills.bill_splitter.data.ReceiptItem;
import com.bills.bill_splitter.data.ReceiptItemRepository;
import com.bills.bill_splitter.data.ReceiptRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;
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
    private final ClaimRepository claimRepository;
    private final SimpMessagingTemplate socket;

    public ReceiptService(
            ReceiptRepository receiptRepository,
            ReceiptItemRepository receiptItemRepository,
            GroupMemberRepository groupMemberRepository,
            ClaimRepository claimRepository,
            SimpMessagingTemplate socket
    ) {
        this.receiptRepository = receiptRepository;
        this.receiptItemRepository = receiptItemRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.claimRepository = claimRepository;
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
        // Broadcast before deleting so subscribers still exist
        socket.convertAndSend("/topic/session-ended/" + id, "SESSION_ENDED");
        // Delete claims first so cascade from receipt → groupMembers/items doesn't leave Claim.groupMember null
        claimRepository.deleteByReceiptItem_Receipt_Id(id);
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
        sendItemEvent(receiptId, "ADD", savedItem, null);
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
                    sendItemEvent(savedItem.getReceiptId(), "UPDATE", savedItem, null);
                    return savedItem;
                });
    }

    @Transactional
    public boolean deleteReceiptItem(Long id) {
        Optional<ReceiptItem> existingItem = receiptItemRepository.findById(id);
        if (existingItem.isEmpty()) {
            return false;
        }

        ReceiptItem item = existingItem.get();
        Long receiptId = item.getReceiptId();
        sendItemEvent(receiptId, "DELETE", item, null);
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
    public Receipt updateReceiptTaxAndTip(Long receiptId, BigDecimal tax, BigDecimal tip, Long memberId) {
        Receipt receipt = receiptRepository.findById(receiptId)
                .orElseThrow(() -> new IllegalArgumentException("Receipt not found: " + receiptId));

        // If memberId is provided (GraphQL call), enforce that only the receipt creator can update tax/tip.
        if (memberId != null) {
            Long leaderId = receipt.getGroupLeader() != null ? receipt.getGroupLeader().getId() : null;
            if (leaderId == null || !leaderId.equals(memberId)) {
                throw new IllegalStateException("Only the receipt creator can update tax and tip.");
            }
        }

        receipt.setTax(tax);
        receipt.setTip(tip);
        recalculateTotal(receiptId);

        Receipt updated = receiptRepository.findById(receiptId)
                .orElseThrow(() -> new IllegalArgumentException("Receipt not found: " + receiptId));
        sendTaxTipEvent(receiptId, updated);
        return updated;
    }

    private void sendTaxTipEvent(Long receiptId, Receipt receipt) {
        String destination = "/topic/tax-tip/" + receiptId;
        String payload = "{\"tax\":" + receipt.getTax() + ",\"tip\":" + receipt.getTip() + ",\"total\":" + receipt.getTotal() + "}";
        socket.convertAndSend(destination, payload);
    }

    /**
     * Overload used by internal components (e.g., ReceiptScanningWorker) that
     * update tax/tip without a specific member context.
     */
    @Transactional
    public Receipt updateReceiptTaxAndTip(Long receiptId, BigDecimal tax, BigDecimal tip) {
        return updateReceiptTaxAndTip(receiptId, tax, tip, null);
    }

    @Transactional
    public GroupMember joinSession(Long receiptId, String name) {
        Receipt receipt = receiptRepository.findById(receiptId)
                .orElseThrow(() -> new IllegalArgumentException("Receipt not found: " + receiptId));

        if (name == null) {
            throw new IllegalArgumentException("Name is required to join session.");
        } else {
            name = name.trim();
        }

        // Check if member already exists (case-insensitive) to avoid duplicate key exception
        Optional<GroupMember> existing = groupMemberRepository.findByReceipt_IdAndNameIgnoreCase(receiptId, name);
        if (existing.isPresent()) {
            return existing.get();
        }

        // Create new member
        GroupMember member = new GroupMember(receipt, name);
        GroupMember saved = groupMemberRepository.save(member);
        sendMemberJoinedEvent(receiptId, saved);
        return saved;
    }

    @Transactional
    public ReceiptItem claimReceiptItem(Long receiptItemId, Long memberId) {
        ReceiptItem item = receiptItemRepository.findById(receiptItemId)
                .orElseThrow(() -> new IllegalArgumentException("Receipt item not found: " + receiptItemId));

        GroupMember member = groupMemberRepository.findById(memberId)
                .orElseThrow(() -> new IllegalArgumentException("Group member not found: " + memberId));

        Long itemReceiptId = item.getReceiptId();
        Long memberReceiptId = member.getReceipt() != null ? member.getReceipt().getId() : null;
        if (itemReceiptId == null || memberReceiptId == null || !itemReceiptId.equals(memberReceiptId)) {
            throw new IllegalArgumentException("Member cannot claim an item from a different receipt.");
        }

        Optional<Claim> existingClaim = claimRepository.findByReceiptItem_IdAndGroupMember_Id(receiptItemId, memberId);
        if (existingClaim.isPresent()) {
            return item;
        }

        Claim claim = new Claim(item, member);
        claimRepository.save(claim);
        sendItemEvent(item.getReceiptId(), "CLAIM", item, member);
        return item;
    }

    @Transactional
    public ReceiptItem unclaimReceiptItem(Long receiptItemId, Long memberId) {
        ReceiptItem item = receiptItemRepository.findById(receiptItemId)
                .orElseThrow(() -> new IllegalArgumentException("Receipt item not found: " + receiptItemId));

        GroupMember member = groupMemberRepository.findById(memberId)
                .orElseThrow(() -> new IllegalArgumentException("Group member not found: " + memberId));

        Long itemReceiptId = item.getReceiptId();
        Long memberReceiptId = member.getReceipt() != null ? member.getReceipt().getId() : null;
        if (itemReceiptId == null || memberReceiptId == null || !itemReceiptId.equals(memberReceiptId)) {
            throw new IllegalArgumentException("Member cannot unclaim an item from a different receipt.");
        }

        Claim existingClaim = claimRepository.findByReceiptItem_IdAndGroupMember_Id(receiptItemId, memberId)
                .orElseThrow(() -> new IllegalStateException("This member has not claimed this item."));

        claimRepository.delete(existingClaim);
        sendItemEvent(item.getReceiptId(), "UNCLAIM", item, member);
        return item;
    }

    @Transactional(readOnly = true)
    public List<GroupMember> findClaimedByForReceiptItem(Long receiptItemId) {
        return claimRepository.findByReceiptItem_Id(receiptItemId).stream()
                .map(Claim::getGroupMember)
                .toList();
    }

    private void sendMemberJoinedEvent(Long receiptId, GroupMember member) {
        String destination = "/topic/members/" + receiptId;
        String payload = member.getId() + "::" + member.getName();
        socket.convertAndSend(destination, payload);
    }

    private void sendItemEvent(Long receiptId, String action, ReceiptItem item, GroupMember member) {
        String destination = "/topic/receipt-items/" + receiptId;
        StringBuilder payload = new StringBuilder();
        payload.append("{\"action\":\"").append(action).append("\"");
        payload.append(",\"itemId\":\"").append(item.getId()).append("\"");
        payload.append(",\"food\":\"").append(item.getFood()).append("\"");
        payload.append(",\"cost\":").append(item.getCost());
        if (member != null) {
            payload.append(",\"memberId\":\"").append(member.getId()).append("\"");
            payload.append(",\"memberName\":\"").append(member.getName()).append("\"");
        }
        payload.append("}");
        socket.convertAndSend(destination, payload.toString());
    }
}
