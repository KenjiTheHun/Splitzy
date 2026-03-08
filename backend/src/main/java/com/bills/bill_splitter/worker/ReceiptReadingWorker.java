package com.bills.bill_splitter.worker;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import com.google.protobuf.InvalidProtocolBufferException;
import net.devh.boot.grpc.client.inject.GrpcClient;

import com.bills.bill_splitter.grpc.ReceiptScanningServiceGrpc;
import com.bills.bill_splitter.grpc.ScanReceiptRequest;
import com.bills.bill_splitter.grpc.ScanReceiptResponse;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.boot.context.event.ApplicationReadyEvent;

@Component
public class ReceiptReadingWorker {
    @GrpcClient("claude-grpc-server")
    private ReceiptScanningServiceGrpc.ReceiptScanningServiceBlockingStub claudeReceiptScanningService;

    private final RedisTemplate<String, byte[]> redis;

    public ReceiptReadingWorker(RedisTemplate<String, byte[]> redis) {
        this.redis = redis;
    } 

    @EventListener(ApplicationReadyEvent.class)
    public void startWorker() {
        new Thread(() -> {
          System.out
              .println("ReceiptReadingWorker.java: Receipt Reading Worker started. Listening for receipt_reading_event_queue events");
          while (true) {
            try {
              byte[] eventBytes = redis.opsForList().leftPop("receipt_reading_event_queue", Duration.ofSeconds(30));
    
              if (eventBytes != null) {
                System.out.println("ReceiptReadingWorker.java: Received event: " + eventBytes);
                readReceipt(eventBytes);
              }
              // if null, just loop and wait again
            } catch (Exception e) {
              if (e.getMessage() != null && e.getMessage().contains("timed out")) {
                // ignore timeout, just loop again
                continue;
              }
              System.err.println("Error processing event: " + e.getMessage());
              e.printStackTrace();
            }
          }
        }).start();
    }

    private void readReceipt(byte[] eventBytes) thows InvalidProtocolBufferException {
        ScanReceiptRequest request = ScanReceiptRequest.parseFrom(eventBytes);
        ScanReceiptResponse response = claudeReceiptScanningService.scanReceipt(request);
        System.out.println("ReceiptReadingWorker.java: Response: " + response.getReceiptText());
    }
}
