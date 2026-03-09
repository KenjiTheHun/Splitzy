"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/atoms/card";
import type { Receipt } from "@/types/receipt";
import { ReceiptListItem } from "@/components/molecules/receipt-list-item";

type ReceiptListProps = {
  receipts: Receipt[];
  onDeleteReceipt: (id: string) => void;
};

export function ReceiptList({
  receipts,
  onDeleteReceipt,
}: ReceiptListProps) {
  return (
    <Card className="bg-mochi-melon/20 border-mochi-melon/50 shadow-[3px_3px_0px_0px_hsl(var(--mochi-melon))]">
      <CardHeader>
        <CardTitle className="text-emerald-700">Receipt List</CardTitle>
        <CardDescription>
          Join a session to add or edit line items for a receipt.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {receipts.map((r) => (
            <ReceiptListItem
              key={r.id}
              receipt={r}
              onDelete={onDeleteReceipt}
            />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
