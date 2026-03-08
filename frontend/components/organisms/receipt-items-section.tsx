"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/atoms/card";
import type { Receipt } from "@/types/receipt";
import { AddReceiptItemForm } from "@/components/molecules/add-receipt-item-form";
import { ReceiptItemRow } from "@/components/molecules/receipt-item-row";
import { ReceiptItemSkeletonList } from "@/components/molecules/receipt-item-skeleton";

export type ScanStatus = "idle" | "scanning" | "completed" | "failed";

type ReceiptItemsSectionProps = {
  receipt: Receipt;
  onAddItem: (input: { receiptId: string; food: string; cost: number }) => Promise<void> | void;
  onUpdateItem: (input: { id: string; food?: string; cost?: number }) => Promise<void> | void;
  onDeleteItem: (id: string) => void;
  onClaimItem: (itemId: string) => Promise<void> | void;
  onUnclaimItem: (itemId: string) => Promise<void> | void;
  currentMemberId: string | null;
  totalCost: number;
  scanStatus?: ScanStatus;
};

export function ReceiptItemsSection({
  receipt,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onClaimItem,
  onUnclaimItem,
  currentMemberId,
  totalCost,
  scanStatus = "idle",
}: ReceiptItemsSectionProps) {
  const isScanning = scanStatus === "scanning";

  return (
    <>
      {!isScanning && (
        <AddReceiptItemForm
          onAddItem={(input) => onAddItem({ receiptId: receipt.id, ...input })}
        />
      )}
      <Card className="mt-4 bg-mochi-taro/20 border-mochi-taro/50">
        <CardHeader>
          <CardTitle className="text-purple-700">Items for &quot;{receipt.name}&quot;</CardTitle>
          <CardDescription>
            {isScanning
              ? "Scanning your receipt... items will appear shortly."
              : "Add line items (food + cost) or edit/remove existing ones."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isScanning ? (
            <ReceiptItemSkeletonList />
          ) : (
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
          )}
        </CardContent>
        <section className="flex flex-col items-end px-6 pb-6 space-y-1 text-sm">
          <div className="flex justify-between w-40 text-muted-foreground">
            <span>Tax:</span>
            <span>{receipt.tax}</span>
          </div>
          <div className="flex justify-between w-40 text-muted-foreground">
            <span>Tip:</span>
            <span>{receipt.tip}</span>
          </div>
          <div className="flex justify-between w-40 pt-2 text-base font-bold border-t ">
            <span>Total:</span>
            <span>{totalCost + receipt.tip + receipt.tax}</span>
          </div>
        </section>
      </Card>
    </>
  );
}
