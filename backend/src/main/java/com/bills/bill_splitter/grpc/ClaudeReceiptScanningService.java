package com.bills.bill_splitter.grpc;

import java.util.Base64;
import java.util.List;

import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.models.messages.Base64ImageSource;
import com.anthropic.models.messages.ContentBlockParam;
import com.anthropic.models.messages.ImageBlockParam;
import com.anthropic.models.messages.Message;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.MessageParam;
import com.anthropic.models.messages.Model;
import com.anthropic.models.messages.TextBlockParam;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import io.grpc.stub.StreamObserver;
import net.devh.boot.grpc.server.service.GrpcService;

@GrpcService
public class ClaudeReceiptScanningService extends ReceiptScanningServiceGrpc.ReceiptScanningServiceImplBase {

    private final AnthropicClient anthropicClient;
    private final ObjectMapper objectMapper;

    public ClaudeReceiptScanningService() {
        this.anthropicClient = AnthropicOkHttpClient.fromEnv();
        this.objectMapper = new ObjectMapper();
    }

    @Override
    public void scanReceipt(ScanReceiptRequest request, StreamObserver<ScanReceiptResponse> responseObserver) {
        try {
            String base64Image = Base64.getEncoder().encodeToString(request.getReceiptImage().toByteArray());

            MessageCreateParams params = MessageCreateParams.builder()
                    .model(Model.CLAUDE_HAIKU_4_5)
                    .maxTokens(1024L)
                    .addMessage(MessageParam.builder()
                            .role(MessageParam.Role.USER)
                            .content(MessageParam.Content.ofBlockParams(List.of(
                                    ContentBlockParam.ofImage(ImageBlockParam.builder()
                                            .source(ImageBlockParam.Source.ofBase64(Base64ImageSource.builder()
                                                    .mediaType(Base64ImageSource.MediaType.IMAGE_JPEG)
                                                    .data(base64Image)
                                                    .build()))
                                            .build()),
                                    ContentBlockParam.ofText(TextBlockParam.builder()
                                            .text("Extract all items with their costs, the tax, and the tip from this receipt. "
                                                    + "Return ONLY valid JSON in this exact format, no other text:\n"
                                                    + "{\"items\": [{\"food\": \"Item name\", \"cost\": \"12.99\"}], \"tax\": \"1.50\", \"tip\": \"3.00\"}\n"
                                                    + "For cost, tax, and tip use ONLY decimal numbers: digits and one decimal point (e.g. \"12.99\"). "
                                                    + "No dollar signs, no commas, no spaces. If tax or tip is not visible, use \"0.00\". "
                                                    + "Use the exact price shown on the receipt for each item.")
                                            .build()))))
                            .build())
                    .build();

            Message message = anthropicClient.messages().create(params);

            String responseText = message.content().stream()
                    .filter(block -> block.isText())
                    .map(block -> block.text().get().text())
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("No text in Claude response"));

            // Claude sometimes wraps JSON in markdown code fences (```json ... ```); strip them
            String jsonText = stripMarkdownCodeFence(responseText);
            JsonNode json = objectMapper.readTree(jsonText);

            ScanReceiptResponse.Builder responseBuilder = ScanReceiptResponse.newBuilder()
                    .setReceiptText(responseText)
                    .setTax(json.has("tax") ? json.get("tax").asText("0.00") : "0.00")
                    .setTip(json.has("tip") ? json.get("tip").asText("0.00") : "0.00");

            if (json.has("items") && json.get("items").isArray()) {
                for (JsonNode item : json.get("items")) {
                    responseBuilder.addItems(ScannedItem.newBuilder()
                            .setFood(item.get("food").asText())
                            .setCost(item.get("cost").asText())
                            .build());
                }
            }

            responseObserver.onNext(responseBuilder.build());
            responseObserver.onCompleted();
        } catch (Exception e) {
            System.err.println("ClaudeReceiptScanningService: Failed to scan receipt: " + e.getMessage());
            responseObserver.onError(io.grpc.Status.INTERNAL
                    .withDescription("Failed to scan receipt: " + e.getMessage())
                    .asRuntimeException());
        }
    }

    /** Strip markdown code fences (e.g. ```json ... ```) so we can parse raw JSON. */
    private static String stripMarkdownCodeFence(String text) {
        if (text == null) return "";
        String s = text.trim();
        if (s.startsWith("```")) {
            int afterFence = s.indexOf('\n');
            if (afterFence != -1) {
                s = s.substring(afterFence + 1);
            } else {
                s = s.replaceFirst("^```[a-zA-Z]*", "");
            }
        }
        if (s.endsWith("```")) {
            s = s.substring(0, s.lastIndexOf("```")).trim();
        }
        return s.trim();
    }
}
