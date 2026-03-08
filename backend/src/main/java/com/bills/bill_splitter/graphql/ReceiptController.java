package com.bills.bill_splitter.graphql;

import com.bills.bill_splitter.data.GroupMember;
import com.bills.bill_splitter.data.Receipt;
import com.bills.bill_splitter.data.ReceiptItem;
import com.bills.bill_splitter.service.ReceiptService;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.graphql.data.method.annotation.SchemaMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Controller
public class ReceiptController {

    private final ReceiptService receiptService;
    private final SimpMessagingTemplate messagingTemplate;

    public ReceiptController(ReceiptService receiptService, SimpMessagingTemplate messagingTemplate) {
        this.receiptService = receiptService;
        this.messagingTemplate = messagingTemplate;
    }

    @QueryMapping
    @Transactional(readOnly = true)
    public List<Receipt> receipts() {
        return receiptService.findAllReceipts();
    }

    @QueryMapping
    @Transactional(readOnly = true)
    public Receipt receipt(@Argument String id) {
        return receiptService.findReceiptById(Long.parseLong(id)).orElse(null);
    }

    @QueryMapping
    @Transactional(readOnly = true)
    public List<ReceiptItem> receiptItems(@Argument String receiptId) {
        return receiptService.findReceiptItemsByReceiptId(Long.parseLong(receiptId));
    }

    @QueryMapping
    @Transactional(readOnly = true)
    public ReceiptItem receiptItem(@Argument String id) {
        return receiptService.findReceiptItemById(Long.parseLong(id)).orElse(null);
    }

    @MutationMapping
    public Receipt addReceipt(@Argument AddReceiptInput input) {
        return receiptService.addReceipt(
                input.name(),
                input.leaderName()
        );
    }

    @MutationMapping
    public Boolean deleteReceipt(@Argument String id) {
        return receiptService.deleteReceipt(Long.parseLong(id));
    }

    @MutationMapping
    public ReceiptItem addReceiptItem(@Argument AddReceiptItemInput input) {
        ReceiptItem item = receiptService.addReceiptItem(
                input.receiptId(),
                input.food(),
                toBigDecimal(input.cost())
        );
        broadcastReceiptUpdate(item.getReceiptId());
        return item;
    }

    @MutationMapping
    public ReceiptItem updateReceiptItem(@Argument String id, @Argument UpdateReceiptItemInput input) {
        ReceiptItem item = receiptService.updateReceiptItem(
                Long.parseLong(id),
                input.food(),
                toBigDecimal(input.cost())
        ).orElse(null);
        if (item != null) {
            broadcastReceiptUpdate(item.getReceiptId());
        }
        return item;
    }

    private static BigDecimal toBigDecimal(Double value) {
        return value == null ? null : BigDecimal.valueOf(value);
    }

    @MutationMapping
    public Boolean deleteReceiptItem(@Argument String id) {
        Boolean deleted = receiptService.deleteReceiptItem(Long.parseLong(id));
        if (Boolean.TRUE.equals(deleted)) {
            messagingTemplate.convertAndSend("/topic/app", "receipt-updated");
        }
        return deleted;
    }

    @MutationMapping
    public com.bills.bill_splitter.data.GroupMember joinSession(@Argument String receiptId, @Argument String name, @Argument Boolean isVegan, @Argument Boolean isVegetarian) {
        return receiptService.joinSession(Long.parseLong(receiptId), name, isVegan != null && isVegan, isVegetarian != null && isVegetarian);
    }

    @MutationMapping
    public ReceiptItem claimReceiptItem(@Argument String receiptItemId, @Argument String memberId) {
        ReceiptItem item = receiptService.claimReceiptItem(Long.parseLong(receiptItemId), Long.parseLong(memberId));
        broadcastReceiptUpdate(item.getReceiptId());
        return item;
    }

    @SchemaMapping(typeName = "ReceiptItem", field = "claimedBy")
    public GroupMember claimedBy(ReceiptItem item) {
        return receiptService.findClaimedByForReceiptItem(item.getId()).orElse(null);
    }

    private void broadcastReceiptUpdate(Long receiptId) {
        messagingTemplate.convertAndSend("/topic/app", "receipt-updated:" + receiptId);
    }
}
