"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/atoms/card";
import type { Receipt } from "@/types/receipt";
import { AddReceiptItemForm } from "@/components/organisms/add-receipt-item-form";
import { ReceiptItemRow } from "@/components/molecules/receipt-item-row";
import { ReceiptItemSkeletonList } from "@/components/molecules/receipt-item-skeleton";
import { ClaimItemCombobox } from "@/components/molecules/claim-item-combobox";

export type ScanStatus = "idle" | "scanning" | "completed" | "failed";

type ReceiptItemsSectionProps = {
  receipt: Receipt;
  onAddItem: (input: { receiptId: string; food: string; cost: number }) => Promise<void> | void;
  onUpdateItem: (input: { id: string; food?: string; cost?: number }) => Promise<void> | void;
  onDeleteItem: (id: string) => void;
  onClaimItem: (itemId: string) => Promise<void> | void;
  onUnclaimItem: (itemId: string) => Promise<void> | void;
  currentMemberId: string | null;
  isCreator: boolean;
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
  isCreator,
  scanStatus = "idle",
}: ReceiptItemsSectionProps) {
  const isScanning = scanStatus === "scanning";

  // Allow claiming from any item; multiple people can claim the same item.
  const canClaim = !!currentMemberId && receipt.items.length > 0;

  return (
    <>
      {!isScanning && isCreator && (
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
        {!isScanning && canClaim && (
          <div className="px-6 pb-2 mb-4">
            <ClaimItemCombobox
              items={receipt.items}
              onClaim={onClaimItem}
              disabled={!currentMemberId}
            />
          </div>
        )}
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
                  isCreator={isCreator}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
