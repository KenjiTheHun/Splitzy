# RFC: Permission Checks
# Objective

To restrict actions like adding, deleting, and editing receipt items to only the receipt creator. Receipt member should only be able to claim and unclaim receipt items.

# Backend Changes

- Expose `groupLeader: GroupMember` on `Receipt` in `schema.graphqls`; removed redundant `leaderName` from Receipt type.
- `AddReceiptInput.leaderName` unchanged (used when creating a receipt).
- Permission checks for add/update/delete receipt items and delete receipt are **not** enforced on the backend yet; UI-only restriction.

# Frontend Updates (Next.js & GraphQL)

- `Receipt` type and queries include `groupLeader { id, name }`; session page computes `isCreator` as `currentMemberId === receipt.groupLeader?.id`.
- Session page passes `isCreator` into `ReceiptItemsSection`; renders `EndSessionButton` only when `isCreator` is true.
- `ReceiptItemsSection` now accepts `isCreator`; shows `AddReceiptItemForm` only when `isCreator` is true; passes `isCreator` to each `ReceiptItemRow`.
- `ReceiptItemRow` now accepts `isCreator`; shows Edit and Delete buttons only when `isCreator` is true; Claim/Unclaim button remain available to all members.

# Next Steps
Perhaps adding the functionality to edit tax and tips for the creator in order to correct incorrect amount that is genereated if the OCR does not correctly process the receipt.