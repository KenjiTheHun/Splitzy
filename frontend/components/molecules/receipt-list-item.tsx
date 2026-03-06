"use client";

import { Button } from "@/components/atoms/button";
import type { Receipt } from "@/types/receipt";
import JoinSessionButton from "@/components/molecules/join-session-button";

type ReceiptListItemProps = {
  receipt: Receipt;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: (id: string) => void;
};

export function ReceiptListItem({
  receipt,
  isSelected,
  onSelect,
  onDelete,
}: ReceiptListItemProps) {
  return (
    <li className="flex gap-2 items-center flex-wrap rounded-xl border-2 border-mochi-melon/40 bg-white/60 p-3 transition-colors hover:bg-mochi-melon/10">
      <span className="flex-1 min-w-[120px] font-semibold">
        {receipt.name}{" "}
        <span className="text-muted-foreground font-normal text-sm">
          ${receipt.total} + ${receipt.tax} tax + ${receipt.tip} tip
        </span>
      </span>
      <Button
        type="button"
        variant={isSelected ? "secondary" : "outline"}
        size="sm"
        onClick={onSelect}
      >
        Edit items
      </Button>
      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={() => onDelete(receipt.id)}
      >
        Delete
      </Button>
      <JoinSessionButton receiptId={receipt.id} />
    </li>
  );
}
