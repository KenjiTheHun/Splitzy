import type { Receipt } from "@/types/receipt";

// Backend sends: receiptId::food::cost::itemId::action::userInfo
// action = "false" → add or update
// action = "true"  → delete
// action = "claim" / "unclaim" → claim changes
export function handleReceiptMessage(
  body: string,
  setReceipts: React.Dispatch<React.SetStateAction<Receipt[]>>,
) {
  const parts = body.split("::");
  const socketReceiptId = parts[0];
  const food = parts[1];
  const cost = parseFloat(parts[2]);
  const itemId = parts[3];
  const action = parts[4];
  const userInfo = parts[5] ?? "";

  if (action === "claim" || action === "unclaim") {
    const [userId, userName = ""] = userInfo.split("|", 2);

    setReceipts((prev) =>
      prev.map((r) => {
        if (String(r.id) !== String(socketReceiptId)) return r;

        return {
          ...r,
          items: r.items.map((i) => {
            if (String(i.id) !== String(itemId)) return i;

            if (action === "claim") {
              return { ...i, claimedBy: userId ? { id: userId, name: userName } : null };
            }
            return { ...i, claimedBy: null };
          }),
        };
      }),
    );
  } else if (action === "true") {
    // Delete
    setReceipts((prev) =>
      prev.map((r) => {
        if (String(r.id) !== String(socketReceiptId)) return r;
        return { ...r, items: r.items.filter((i) => String(i.id) !== String(itemId)) };
      }),
    );
  } else {
    // Add or update (action === "false")
    setReceipts((prev) =>
      prev.map((r) => {
        if (String(r.id) !== String(socketReceiptId)) return r;

        const existingIndex = r.items.findIndex((i) => String(i.id) === String(itemId));
        if (existingIndex >= 0) {
          // Update existing item
          const updatedItems = [...r.items];
          updatedItems[existingIndex] = {
            ...updatedItems[existingIndex],
            food,
            cost,
          };
          return { ...r, items: updatedItems };
        }

        // Add new item
        return {
          ...r,
          items: [
            ...r.items,
            { id: itemId, food, cost, receiptId: socketReceiptId },
          ],
        };
      }),
    );
  }
}
