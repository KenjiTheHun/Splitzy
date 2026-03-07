package com.bills.bill_splitter.grpc;

import com.bills.bill_splitter.grpc.ScanReceiptRequest;
import com.bills.bill_splitter.grpc.ScanReceiptResponse;
import com.bills.bill_splitter.grpc.ReceiptScanningServiceGrpc;
import io.grpc.stub.StreamObserver;
import net.devh.boot.grpc.server.service.GrpcService;

@GrpcService
public class ClaudeReceiptScanningService extends ReceiptScanningServiceGrpc.ReceiptScanningServiceImplBase {
    @Override
    public void scanReceipt(ScanReceiptRequest request, StreamObserver<ScanReceiptResponse> responseObserver) {
        responseObserver.onNext(
            ScanReceiptResponse.newBuilder()
                .setReceiptText("Hello, world!")
                .build()
        );
        responseObserver.onCompleted();
    }
}
