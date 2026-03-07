# RFC: Session Creation, GraphQL Integration, and Next.js Routing Fixes
# Objective

Define ownership for sessions, whoever created it should be the only one to add and delete receipt items in a session

# Backend Changes

After some debate within the group, we ultmately decided to forgo the 'Session' object and instead use the 'Receipt' object as the session for users to join:

- The total, tip, and tax of a receipt is now instantiated to zero upon receipt creation. Leaving calculation to receipt upload and OCR processing.
- ReceiptService, ReceiptController, AddReceiptInput, and GraphQL schema all updated to reflect changes in frontend input, so now receipt creation only takes the receipt name and receipt owner/creator name.

# Frontend Updates (Next.js & GraphQL)

Removed inputs to add total, tax, and tip for the receipt. Added a new text input for user to enter their own name so a new group leader (group member object) is created when new receipt is added.

# Next Steps
Next, we would want the UI to be taken to the individual receipt page whenever a new receipt is added, thus moving individual receipt operations to their own unique pages. 