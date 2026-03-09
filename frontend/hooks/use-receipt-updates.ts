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
  currentMemberId: string | null,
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
              { id: event.itemId, food: event.food, cost: event.cost, receiptId: sessionId, claimedBy: [] },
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
            items: r.items.map((i) => {
              if (String(i.id) !== event.itemId || !event.memberId) return i;
              const already = i.claimedBy.some((c) => c.id === event.memberId);
              if (already) return i;
              return { ...i, claimedBy: [...i.claimedBy, { id: event.memberId, name: event.memberName ?? "" }] };
            }),
          };
        }

        case "UNCLAIM": {
          return {
            ...r,
            items: r.items.map((i) =>
              String(i.id) === event.itemId
                ? { ...i, claimedBy: i.claimedBy.filter((c) => c.id !== event.memberId) }
                : i,
            ),
          };
        }

        default:
          return r;
      }
    });

    // Recalculate total from the updated session receipt
    const updatedReceipt = next.find((r) => String(r.id) === sessionId);

    // Recalculate total for this receipt
    const newTotal =
      updatedReceipt?.items.reduce((sum, item) => sum + (item.cost ?? 0), 0) ?? 0;
    setTotal(newTotal);

    // Recalculate the current user's share based on their member id,
    // not the member who triggered the event.
    if (currentMemberId) {
      const newUserCost =
        updatedReceipt?.items.reduce((sum, item) => {
          const claims = item.claimedBy ?? [];
          const userClaimed = claims.some((c) => c.id === currentMemberId);
          if (!userClaimed) return sum;
          return sum + (item.cost ?? 0) / claims.length;
        }, 0) ?? 0;
      setUserCost(newUserCost);
    }

    return next;
  });
}