# RFC: Live updates with websockets

# Objective

Live updates when everyone is in the session for adding, updating, deleting, claiming, and unclaiming items, as well as seeing new members join in real time.

# Backend Changes

All WebSocket topics are now scoped per receipt instead of using a single global `/topic/app`:

- `/topic/receipt-items/{receiptId}` — broadcasts item events (add, update, delete, claim, unclaim) as JSON with a clear `action` field (`ADD`, `UPDATE`, `DELETE`, `CLAIM`, `UNCLAIM`) along with `itemId`, `food`, `cost`, and optional `memberId`/`memberName` for claims.
- `/topic/members/{receiptId}` — broadcasts when a new group member joins the session.
- `/topic/receipt-scans/{receiptId}` — broadcasts scan status events (PROCESSING, COMPLETED, FAILED).

`ReceiptService.sendItemEvent()` builds and sends the JSON payload. Each call site reads clearly, e.g. `sendItemEvent(receiptId, "ADD", savedItem, null)`.

`ReceiptService.sendMemberJoinedEvent()` broadcasts the new member's id and name when they join.

# Frontend Updates (Next.js & GraphQL)

Extracted WebSocket logic into reusable hooks:

- `useStompClient` — manages the STOMP connection and subscribes to a list of topics.
- `useReceiptUpdates` — parses the JSON item events and updates local receipt state via a typed `switch` on `event.action`. No more delimiter splitting or ambiguous action values.

The session page subscribes to all three receipt-scoped topics through `useStompClient`, so each session only receives events relevant to its own receipt.

# Next Steps

- Support multiple group members claiming the same item and splitting the cost evenly
- Display per-person cost breakdowns including tax and tip
