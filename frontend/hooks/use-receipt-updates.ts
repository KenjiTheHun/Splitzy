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
  setReceipt: React.Dispatch<React.SetStateAction<Receipt | null>>,
  setTotal: React.Dispatch<React.SetStateAction<number>>,
  setUserCost: React.Dispatch<React.SetStateAction<number>>,
  currentMemberId: string | null,
) {
  const event: ItemEvent = JSON.parse(body);

  setReceipt((prev) => {
    if (!prev) return prev;

    let updated: Receipt;

    switch (event.action) {
      case "ADD": {
        if (prev.items.some((i) => String(i.id) === event.itemId)) return prev;
        updated = {
          ...prev,
          items: [
            ...prev.items,
            { id: event.itemId, food: event.food, cost: event.cost, receiptId: prev.id, claimedBy: [] },
          ],
        };
        break;
      }

      case "UPDATE": {
        updated = {
          ...prev,
          items: prev.items.map((i) =>
            String(i.id) === event.itemId
              ? { ...i, food: event.food, cost: event.cost }
              : i,
          ),
        };
        break;
      }

      case "DELETE": {
        updated = {
          ...prev,
          items: prev.items.filter((i) => String(i.id) !== event.itemId),
        };
        break;
      }

      case "CLAIM": {
        updated = {
          ...prev,
          items: prev.items.map((i) => {
            if (String(i.id) !== event.itemId || !event.memberId) return i;
            const already = i.claimedBy.some((c) => c.id === event.memberId);
            if (already) return i;
            return { ...i, claimedBy: [...i.claimedBy, { id: event.memberId, name: event.memberName ?? "" }] };
          }),
        };
        break;
      }

      case "UNCLAIM": {
        updated = {
          ...prev,
          items: prev.items.map((i) =>
            String(i.id) === event.itemId
              ? { ...i, claimedBy: i.claimedBy.filter((c) => c.id !== event.memberId) }
              : i,
          ),
        };
        break;
      }

      default:
        return prev;
    }

    const newTotal = updated.items.reduce((sum, item) => sum + (item.cost ?? 0), 0);
    setTotal(newTotal);

    if (currentMemberId) {
      const newUserCost = updated.items.reduce((sum, item) => {
        const claims = item.claimedBy ?? [];
        const userClaimed = claims.some((c) => c.id === currentMemberId);
        if (!userClaimed) return sum;
        return sum + (item.cost ?? 0) / claims.length;
      }, 0);
      setUserCost(newUserCost);
    }

    return updated;
  });
}
