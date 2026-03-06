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
    <li className="flex gap-2 items-center flex-wrap">
      <span className="flex-1 min-w-[120px]">
        {receipt.name} (total: {receipt.total}, tax: {receipt.tax}, tip:{" "}
        {receipt.tip})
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
