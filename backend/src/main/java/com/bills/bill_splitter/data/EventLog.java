package com.bills.bill_splitter.data;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "event_logs")
public class EventLog {

    public static final String PROCESSING = "PROCESSING";
    public static final String COMPLETED = "COMPLETED";
    public static final String FAILED = "FAILED";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String status;

    private Long receiptId;

    @Column(nullable = false)
    private Instant createdAt;

    public EventLog() {}

    public EventLog(String status) {
        this.status = status;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Long getReceiptId() { return receiptId; }
    public void setReceiptId(Long receiptId) { this.receiptId = receiptId; }

    public Instant getCreatedAt() { return createdAt; }
}
