package com.bills.bill_splitter.graphql;

public record AddReceiptInput(String name, Double total, Double tax, Double tip) {}
