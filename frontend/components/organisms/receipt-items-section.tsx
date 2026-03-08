"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/atoms/card";
import type { Receipt } from "@/types/receipt";
import { AddReceiptItemForm } from "@/components/molecules/add-receipt-item-form";
import { ReceiptItemRow } from "@/components/molecules/receipt-item-row";

type ReceiptItemsSectionProps = {
  receipt: Receipt;
  onAddItem: (input: { receiptId: string; food: string; cost: number }) => Promise<void> | void;
  onUpdateItem: (input: { id: string; food?: string; cost?: number }) => Promise<void> | void;
  onDeleteItem: (id: string) => void;
  onClaimItem: (itemId: string) => Promise<void> | void;
  onUnclaimItem: (itemId: string) => Promise<void> | void;
  currentMemberId: string | null;
};

export function ReceiptItemsSection({
  receipt,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onClaimItem,
  onUnclaimItem,
  currentMemberId,
}: ReceiptItemsSectionProps) {
  return (
    <>
      <AddReceiptItemForm
        onAddItem={(input) => onAddItem({ receiptId: receipt.id, ...input })}
      />
      <Card className="mt-4 bg-mochi-taro/20 border-mochi-taro/50">
        <CardHeader>
          <CardTitle className="text-purple-700">Items for &quot;{receipt.name}&quot;</CardTitle>
          <CardDescription>
            Add line items (food + cost) or edit/remove existing ones.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {receipt.items.map((item) => (
              <ReceiptItemRow
                key={item.id}
                item={item}
                onUpdate={onUpdateItem}
                onDelete={onDeleteItem}
                onClaim={onClaimItem}
                onUnclaim={onUnclaimItem}
                currentMemberId={currentMemberId}
              />
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
