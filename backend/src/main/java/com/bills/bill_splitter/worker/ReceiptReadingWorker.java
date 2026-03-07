package com.bills.bill_splitter.worker;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import com.google.protobuf.InvalidProtocolBufferException;
import net.devh.boot.grpc.client.inject.GrpcClient;

import com.bills.bill_splitter.grpc.ReceiptScanningServiceGrpc;
import com.bills.bill_splitter.grpc.ScanReceiptRequest;
import com.bills.bill_splitter.grpc.ScanReceiptResponse;

import org.springframework.data.redis.core.RedisTemplate;

@Component
public class ReceiptReadingWorker {
    @GrpcClient("claude-grpc-server")
    private ReceiptScanningServiceGrpc.ReceiptScanningServiceBlockingStub claudeReceiptScanningService;

    private final RedisTemplate<String, byte[]> redis;

    public ReceiptReadingWorker(RedisTemplate<String, byte[]> redis) {
        this.redis = redis;
    } 
}
