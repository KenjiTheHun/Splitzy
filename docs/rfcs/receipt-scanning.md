# RFC: Receipt Image Upload and AI-Powered Scanning

# Objective

Allow users to upload a photo of their receipt when creating a session. The receipt is scanned by Claude AI to automatically extract line items, tax, and tip. While scanning is in progress, the session page shows a skeleton loading UI. All connected users see real-time updates via WebSocket as scanning progresses and completes.

# Backend Changes

## REST Upload Endpoint

Added `ReceiptScanController` with a `POST /api/receipts/{receiptId}/scan` endpoint that accepts a multipart image file. The controller serializes the image bytes and receipt ID into a protobuf `ScanReceiptRequest` and pushes it onto a Redis queue (`receipt_scanning_event_queue`), returning 202 Accepted immediately so the user isn't blocked.

## gRPC Claude Scanning Service

Created `ClaudeReceiptScanningService` implementing a protobuf-defined `ReceiptScanningService`. It sends the receipt image to Claude Haiku 4.5 as a base64-encoded vision input with a structured prompt, then parses the JSON response into a list of `ScannedItem` objects (food + cost), tax, and tip. Service contract defined in `receipt_scanning.proto`.

## Background Worker

`ReceiptScanningWorker` continuously polls the Redis queue for scan jobs. For each job it:

1. Sends a PROCESSING event over WebSocket to `/topic/receipt-scans/{receiptId}`
2. Calls the gRPC Claude service to scan the image
3. Persists extracted items via `ReceiptService.addReceiptItem()` and updates tax/tip via `ReceiptService.updateReceiptTaxAndTip()`
4. Sends a COMPLETED or FAILED event over WebSocket to frontend

## WebSocket Topics

- `/topic/receipt-scans/{receiptId}` — new topic for scan status events (PROCESSING, COMPLETED, FAILED)
- `/topic/app` — existing topic, now also used to broadcast individual item additions as they're saved during scanning

# Frontend Updates (Next.js & GraphQL)

## Home Page Redirect

After creating a receipt and uploading an image, the home page now auto-joins the creator as group leader through the `JOIN_SESSION` mutation (storing member info in localStorage), fires the scan request, and redirects to `/session/{receiptId}?scanning=true`. If no file is uploaded, it redirects without the scanning flag.

## Scan-Aware Session Page

The session page reads the `?scanning=true` query param on mount and subscribes to `/topic/receipt-scans/{receiptId}` for scan status events. On COMPLETED, it refetches receipt data and removes the query param from the URL. On page reload, if the receipt already has items, it skips straight to idle instead of showing the skeleton forever.

## Extracted Hooks for Maintainability

- `useStompClient` — manages STOMP WebSocket connection and topic subscriptions
- `useReceiptScan` — manages scan status state, URL query param cleanup, and scan event parsing
- `useReceiptUpdates` — parses `/topic/app` messages for item add/update/delete/claim/unclaim and updates local state
- `useReceiptItems` — provides handlers for all receipt item GraphQL mutations (add, update, delete, claim, unclaim)

# Next Steps

- Support multiple group member being able to claim the same item
- Display tax, tip, and total on the session pages
- Join session should be prompted by navigating to a session specific URL rather than a join button on the home screen

