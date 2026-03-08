package com.bills.bill_splitter.worker;

import java.time.Duration;

import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import com.google.protobuf.InvalidProtocolBufferException;
import net.devh.boot.grpc.client.inject.GrpcClient;

import com.bills.bill_splitter.data.EventLog;
import com.bills.bill_splitter.data.EventLogRepository;
import com.bills.bill_splitter.grpc.ReceiptScanningServiceGrpc;
import com.bills.bill_splitter.grpc.ScanReceiptRequest;
import com.bills.bill_splitter.grpc.ScanReceiptResponse;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.boot.context.event.ApplicationReadyEvent;

@Component
public class ReceiptScanningWorker {
    @GrpcClient("claude-grpc-server")
    private ReceiptScanningServiceGrpc.ReceiptScanningServiceBlockingStub claudeReceiptScanningService;

    private final RedisTemplate<String, byte[]> redis;
    private final SimpMessagingTemplate socket;
    private final EventLogRepository eventLogRepository;

    public ReceiptScanningWorker(RedisTemplate<String, byte[]> redis, SimpMessagingTemplate socket,
            EventLogRepository eventLogRepository) {
        this.redis = redis;
        this.socket = socket;
        this.eventLogRepository = eventLogRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void startWorker() {
        new Thread(() -> {
            System.out.println(
                    "ReceiptScanningWorker.java: Receipt Scanning Worker started. Listening for receipt_scanning_event_queue events");
            while (true) {
                try {
                    byte[] eventBytes = redis.opsForList().leftPop("receipt_scanning_event_queue",
                            Duration.ofSeconds(30));

                    if (eventBytes != null) {
                        System.out.println("ReceiptScanningWorker.java: Received event");
                        scanReceipt(eventBytes);
                    }
                } catch (Exception e) {
                    if (e.getMessage() != null && e.getMessage().contains("timed out")) {
                        continue;
                    }
                    System.err.println("Error processing event: " + e.getMessage());
                    e.printStackTrace();
                }
            }
        }).start();
    }

    private void scanReceipt(byte[] eventBytes) throws InvalidProtocolBufferException {
        ScanReceiptRequest request = ScanReceiptRequest.parseFrom(eventBytes);
        long receiptId = request.getReceiptId();

        EventLog processingLog = new EventLog(EventLog.PROCESSING);
        processingLog.setReceiptId(receiptId);
        eventLogRepository.save(processingLog);

        String destination = "/topic/receipt-scans/" + receiptId;
        long timestamp = System.currentTimeMillis();

        String processingPayload = String.format(
                "{\"receiptId\":%d,\"status\":\"PROCESSING\",\"timestamp\":%d}",
                receiptId, timestamp);
        socket.convertAndSend(destination, processingPayload);

        try {
            ScanReceiptResponse response = claudeReceiptScanningService.scanReceipt(request);

            if (response.getReceiptText() == null || response.getReceiptText().isEmpty()) {
                throw new RuntimeException("gRPC returned an empty receipt text");
            }

            EventLog completedLog = new EventLog(EventLog.COMPLETED);
            completedLog.setReceiptId(receiptId);
            eventLogRepository.save(completedLog);

            String payload = String.format(
                    "{\"receiptId\":%d,\"status\":\"COMPLETED\",\"receiptText\":\"%s\",\"timestamp\":%d}",
                    receiptId, response.getReceiptText(), timestamp);
            socket.convertAndSend(destination, payload);
            System.out.println("ReceiptScanningWorker.java: Sent to WebSocket " + destination + ": " + payload);
        } catch (Exception e) {
            EventLog failedLog = new EventLog(EventLog.FAILED);
            failedLog.setReceiptId(receiptId);
            eventLogRepository.save(failedLog);

            String payload = String.format(
                    "{\"receiptId\":%d,\"status\":\"FAILED\",\"error\":\"%s\",\"timestamp\":%d}",
                    receiptId, e.getMessage(), timestamp);
            socket.convertAndSend(destination, payload);
            System.err.println("ReceiptScanningWorker.java: Failed to scan receipt " + receiptId + ": "
                    + e.getMessage());
        }
    }
}
