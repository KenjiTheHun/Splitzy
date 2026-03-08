import type { Receipt } from "@/types/receipt";

type ItemEvent = {
  action: "ADD" | "UPDATE" | "DELETE" | "CLAIM" | "UNCLAIM";
  itemId: string;
  food: string;
  cost: number;
  memberId?: string;
  memberName?: string;
};

export function handleReceiptItemEvent(
  body: string,
  sessionId: string,
  setReceipts: React.Dispatch<React.SetStateAction<Receipt[]>>,
  setTotal: React.Dispatch<React.SetStateAction<number>>,
  setUserCost: React.Dispatch<React.SetStateAction<number>>,
  tax: number | undefined
) {
  const event: ItemEvent = JSON.parse(body);

  setReceipts((prev) => {
    const next = prev.map((r) => {
      if (String(r.id) !== sessionId) return r;

      switch (event.action) {
        case "ADD": {
          if (r.items.some((i) => String(i.id) === event.itemId)) return r;
          return {
            ...r,
            items: [
              ...r.items,
              { id: event.itemId, food: event.food, cost: event.cost, receiptId: sessionId },
            ],
          };
        }

        case "UPDATE": {
          return {
            ...r,
            items: r.items.map((i) =>
              String(i.id) === event.itemId
                ? { ...i, food: event.food, cost: event.cost }
                : i,
            ),
          };
        }

        case "DELETE": {
          return {
            ...r,
            items: r.items.filter((i) => String(i.id) !== event.itemId),
          };
        }

        case "CLAIM": {
          return {
            ...r,
            items: r.items.map((i) =>
              String(i.id) === event.itemId
                ? { ...i, claimedBy: event.memberId ? { id: event.memberId, name: event.memberName ?? "" } : null }
                : i,
            ),
          };
        }

        case "UNCLAIM": {
          return {
            ...r,
            items: r.items.map((i) =>
              String(i.id) === event.itemId ? { ...i, claimedBy: null } : i,
            ),
          };
        }

        default:
          return r;
      }
    });

    // Recalculate total from the updated session receipt
    const updatedReceipt = next.find((r) => String(r.id) === sessionId);
    const newTotal = updatedReceipt?.items.reduce((sum, item) => sum + (item.cost ?? 0), 0) ?? 0;
    setTotal(newTotal);
    const newUserCost = updatedReceipt?.items.reduce((sum, item) => {
      const claims = item.claimedBy ? [item.claimedBy] : [];
      const userClaimed = claims.some((c) => c.id === event.memberId);
      console.log("component: ", userClaimed);
      console.log("component cliaims: ", claims);
      if (!userClaimed) return sum;
      return sum + (item.cost ?? 0) / claims.length;
    }, 0) ?? 0;
    setUserCost(newUserCost);

    return next;
  });
}