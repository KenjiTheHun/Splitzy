package com.bills.bill_splitter.graphql;

import com.bills.bill_splitter.data.Receipt;
import com.bills.bill_splitter.data.ReceiptItem;
import com.bills.bill_splitter.service.ReceiptService;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import java.math.BigDecimal;
import java.util.List;

@Controller
public class ReceiptController {

    private final ReceiptService receiptService;

    public ReceiptController(ReceiptService receiptService) {
        this.receiptService = receiptService;
    }

    @QueryMapping
    public List<Receipt> receipts() {
        return receiptService.findAllReceipts();
    }

    @QueryMapping
    public Receipt receipt(@Argument String id) {
        return receiptService.findReceiptById(Long.parseLong(id)).orElse(null);
    }

    @QueryMapping
    public List<ReceiptItem> receiptItems(@Argument String receiptId) {
        return receiptService.findReceiptItemsByReceiptId(Long.parseLong(receiptId));
    }

    @QueryMapping
    public ReceiptItem receiptItem(@Argument String id) {
        return receiptService.findReceiptItemById(Long.parseLong(id)).orElse(null);
    }

    @MutationMapping
    public Receipt addReceipt(@Argument AddReceiptInput input) {
        return receiptService.addReceipt(
                input.name(),
                toBigDecimal(input.total()),
                toBigDecimal(input.tax()),
                toBigDecimal(input.tip())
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
}
