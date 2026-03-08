package com.bills.bill_splitter.rest;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.bills.bill_splitter.grpc.ScanReceiptRequest;

@RestController
@RequestMapping("/api/receipts")
public class ReceiptScanController {

    private final RedisTemplate<String, byte[]> redis;

    public ReceiptScanController(RedisTemplate<String, byte[]> redis) {
        this.redis = redis;
    }

    @PostMapping("/{receiptId}/scan")
    public ResponseEntity<Void> scanReceipt(@PathVariable Long receiptId,
            @RequestParam("file") MultipartFile file) throws Exception {
        byte[] imageBytes = file.getBytes();

        ScanReceiptRequest request = ScanReceiptRequest.newBuilder()
                .setReceiptImage(com.google.protobuf.ByteString.copyFrom(imageBytes))
                .setReceiptId(receiptId)
                .build();

        redis.opsForList().rightPush("receipt_scanning_event_queue", request.toByteArray());

        return ResponseEntity.accepted().build();
    }
}
