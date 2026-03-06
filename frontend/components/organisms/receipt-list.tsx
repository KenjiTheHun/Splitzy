"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/atoms/card";
import type { Receipt } from "@/types/receipt";
import { ReceiptListItem } from "@/components/molecules/receipt-list-item";

type ReceiptListProps = {
  receipts: Receipt[];
  selectedId: string | null;
  onSelectReceipt: (id: string) => void;
  onDeleteReceipt: (id: string) => void;
};

export function ReceiptList({
  receipts,
  selectedId,
  onSelectReceipt,
  onDeleteReceipt,
}: ReceiptListProps) {
  return (
    <Card className="bg-mochi-melon/20 border-mochi-melon/50">
      <CardHeader>
        <CardTitle className="text-emerald-700">Receipt List</CardTitle>
        <CardDescription>
          Click &quot;Edit items&quot; to add or edit line items for a receipt.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {receipts.map((r) => (
            <ReceiptListItem
              key={r.id}
              receipt={r}
              isSelected={selectedId === r.id}
              onSelect={() => onSelectReceipt(r.id)}
              onDelete={onDeleteReceipt}
            />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
