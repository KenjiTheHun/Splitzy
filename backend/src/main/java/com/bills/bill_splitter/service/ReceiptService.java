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
        sendThroughSocket(receiptId.toString(), savedItem.getId().toString(), food, cost, "false", "");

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
                    sendThroughSocket(savedItem.getReceiptId().toString(), savedItem.getId().toString(), food, cost, "false", "");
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
        sendThroughSocket(receiptId.toString(), id.toString(), "name", existingItem.get().getCost(), "true", "");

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

    @Transactional
    public GroupMember joinSession(Long receiptId, String name, boolean isVegan, boolean isVegetarian) {
        Receipt receipt = receiptRepository.findById(receiptId)
                .orElseThrow(() -> new IllegalArgumentException("Receipt not found: " + receiptId));

        if (name == null) {
            throw new IllegalArgumentException("Name is required to join session.");
        } else {
            name = name.trim();
        }

        // Check if member already exists to avoid duplicate key exception
        Optional<GroupMember> existing = groupMemberRepository.findByReceipt_IdAndName(receiptId, name);
        if (existing.isPresent()) {
            return existing.get();
        }

        // Create new member
        GroupMember member = new GroupMember(receipt, name);
        member.setVegan(isVegan);
        member.setVegetarian(isVegetarian);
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

        Optional<Claim> existingClaim = claimRepository.findByReceiptItem_Id(receiptItemId);
        if (existingClaim.isPresent()) {
            Claim claim = existingClaim.get();
            if (claim.getGroupMember() != null && memberId.equals(claim.getGroupMember().getId())) {
                return item;
            }
            throw new IllegalStateException("This item has already been claimed.");
        }

        Claim claim = new Claim(item, member);
        claimRepository.save(claim);
        sendThroughSocket(
            item.getReceiptId().toString(),
            item.getId().toString(),
            item.getFood(),
            item.getCost(),
            "claim",
            member.getId() + "|" + member.getName()
        );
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

        Claim existingClaim = claimRepository.findByReceiptItem_Id(receiptItemId)
                .orElseThrow(() -> new IllegalStateException("This item is not currently claimed."));

        Long claimingMemberId = existingClaim.getGroupMember() != null ? existingClaim.getGroupMember().getId() : null;
        if (claimingMemberId == null || !memberId.equals(claimingMemberId)) {
            throw new IllegalStateException("Only the member who claimed this item can unclaim it.");
        }

        claimRepository.delete(existingClaim);
        sendThroughSocket(
            item.getReceiptId().toString(),
            item.getId().toString(),
            item.getFood(),
            item.getCost(),
            "unclaim",
            member.getId() + "|" + member.getName()
        );
        return item;
    }

    @Transactional(readOnly = true)
    public Optional<GroupMember> findClaimedByForReceiptItem(Long receiptItemId) {
        return claimRepository.findByReceiptItem_Id(receiptItemId)
                .map(Claim::getGroupMember);
    }

    private void sendMemberJoinedEvent(Long receiptId, GroupMember member) {
        String destination = "/topic/members/" + receiptId;
        String payload = member.getId() + "::" + member.getName();
        socket.convertAndSend(destination, payload);
    }

    private void sendThroughSocket(String receiptId, String receiptItemId, String food, BigDecimal cost, String action, String userInfo) {
        String destination = "/topic/app";
        String payload = receiptId
                + "::" + food
                + "::" + cost.toString()
                + "::" + receiptItemId
                + "::" + action
                + "::" + userInfo;
        socket.convertAndSend(destination, payload);
    }
}
