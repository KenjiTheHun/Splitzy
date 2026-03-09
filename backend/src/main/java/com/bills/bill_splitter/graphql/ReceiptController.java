package com.bills.bill_splitter.graphql;

import com.bills.bill_splitter.data.GroupMember;
import com.bills.bill_splitter.data.Receipt;
import com.bills.bill_splitter.data.ReceiptItem;
import com.bills.bill_splitter.service.ReceiptService;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.graphql.data.method.annotation.SchemaMapping;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Controller
public class ReceiptController {

    private final ReceiptService receiptService;

    public ReceiptController(ReceiptService receiptService) {
        this.receiptService = receiptService;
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
        return receiptService.addReceiptItem(
                input.receiptId(),
                input.food(),
                toBigDecimal(input.cost())
        );
    }

    @MutationMapping
    public ReceiptItem updateReceiptItem(@Argument String id, @Argument UpdateReceiptItemInput input) {
        System.out.println("hitting receiptitem controller");
        return receiptService.updateReceiptItem(
                Long.parseLong(id),
                input.food(),
                toBigDecimal(input.cost())
        ).orElse(null);
    }

    private static BigDecimal toBigDecimal(Double value) {
        return value == null ? null : BigDecimal.valueOf(value);
    }

    @MutationMapping
    public Boolean deleteReceiptItem(@Argument String id) {
        return receiptService.deleteReceiptItem(Long.parseLong(id));
    }

    @MutationMapping
    public Receipt updateReceiptTaxAndTip(
            @Argument String receiptId,
            @Argument Double tax,
            @Argument Double tip,
            @Argument String memberId
    ) {
        return receiptService.updateReceiptTaxAndTip(
                Long.parseLong(receiptId),
                toBigDecimal(tax),
                toBigDecimal(tip),
                Long.parseLong(memberId)
        );
    }

    @MutationMapping
    public com.bills.bill_splitter.data.GroupMember joinSession(@Argument String receiptId, @Argument String name, @Argument Boolean isVegan, @Argument Boolean isVegetarian) {
        return receiptService.joinSession(Long.parseLong(receiptId), name, isVegan != null && isVegan, isVegetarian != null && isVegetarian);
    }

    @MutationMapping
    public ReceiptItem claimReceiptItem(@Argument String receiptItemId, @Argument String memberId) {
        return receiptService.claimReceiptItem(Long.parseLong(receiptItemId), Long.parseLong(memberId));
    }

    @MutationMapping
    public ReceiptItem unclaimReceiptItem(@Argument String receiptItemId, @Argument String memberId) {
        return receiptService.unclaimReceiptItem(Long.parseLong(receiptItemId), Long.parseLong(memberId));
    }

    @SchemaMapping(typeName = "ReceiptItem", field = "claimedBy")
    public java.util.List<GroupMember> claimedBy(ReceiptItem item) {
        return receiptService.findClaimedByForReceiptItem(item.getId());
    }

}
