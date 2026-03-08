package com.bills.bill_splitter.worker;

import java.math.BigDecimal;
import java.time.Duration;

import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import com.google.protobuf.InvalidProtocolBufferException;
import net.devh.boot.grpc.client.inject.GrpcClient;

import com.bills.bill_splitter.data.EventLog;
import com.bills.bill_splitter.data.EventLogRepository;
import com.bills.bill_splitter.grpc.ReceiptScanningServiceGrpc;
import com.bills.bill_splitter.grpc.ScannedItem;
import com.bills.bill_splitter.grpc.ScanReceiptRequest;
import com.bills.bill_splitter.grpc.ScanReceiptResponse;
import com.bills.bill_splitter.service.ReceiptService;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.boot.context.event.ApplicationReadyEvent;

@Component
public class ReceiptScanningWorker {
    @GrpcClient("claude-grpc-server")
    private ReceiptScanningServiceGrpc.ReceiptScanningServiceBlockingStub claudeReceiptScanningService;

    private final RedisTemplate<String, byte[]> redis;
    private final SimpMessagingTemplate socket;
    private final EventLogRepository eventLogRepository;
    private final ReceiptService receiptService;

    public ReceiptScanningWorker(RedisTemplate<String, byte[]> redis, SimpMessagingTemplate socket,
            EventLogRepository eventLogRepository, ReceiptService receiptService) {
        this.redis = redis;
        this.socket = socket;
        this.eventLogRepository = eventLogRepository;
        this.receiptService = receiptService;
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

    private void sendScanEvent(long receiptId, String status, String error) {
        EventLog log = new EventLog(status);
        log.setReceiptId(receiptId);
        eventLogRepository.save(log);

        String destination = "/topic/receipt-scans/" + receiptId;
        String payload = error != null
                ? String.format("{\"receiptId\":%d,\"status\":\"%s\",\"error\":\"%s\",\"timestamp\":%d}",
                        receiptId, status, error, System.currentTimeMillis())
                : String.format("{\"receiptId\":%d,\"status\":\"%s\",\"timestamp\":%d}",
                        receiptId, status, System.currentTimeMillis());
        socket.convertAndSend(destination, payload);
        System.out.println("ReceiptScanningWorker.java: Sent to WebSocket " + destination + ": " + payload);
    }

    private void scanReceipt(byte[] eventBytes) throws InvalidProtocolBufferException {
        ScanReceiptRequest request = ScanReceiptRequest.parseFrom(eventBytes);
        long receiptId = request.getReceiptId();

        sendScanEvent(receiptId, EventLog.PROCESSING, null);

        try {
            ScanReceiptResponse response = claudeReceiptScanningService.scanReceipt(request);

            if (response.getItemsCount() == 0) {
                throw new RuntimeException("gRPC returned no receipt items");
            }

            for (ScannedItem item : response.getItemsList()) {
                receiptService.addReceiptItem(receiptId, item.getFood(), new BigDecimal(item.getCost()));
            }

            receiptService.updateReceiptTaxAndTip(receiptId,
                    new BigDecimal(response.getTax()), new BigDecimal(response.getTip()));

            sendScanEvent(receiptId, EventLog.COMPLETED, null);
        } catch (Exception e) {
            sendScanEvent(receiptId, EventLog.FAILED, e.getMessage());
            System.err.println("ReceiptScanningWorker.java: Failed to scan receipt " + receiptId + ": "
                    + e.getMessage());
        }
    }
}
