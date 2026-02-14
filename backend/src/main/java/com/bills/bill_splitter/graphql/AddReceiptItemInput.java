package com.bills.bill_splitter.graphql;

public record AddReceiptItemInput(Long receiptId, String food, Double cost) {}
