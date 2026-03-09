"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/atoms/card";
import { Input } from "@/components/atoms/input";
import { Button } from "@/components/atoms/button";
import type { Receipt } from "@/types/receipt";
import { AddReceiptItemForm } from "@/components/molecules/add-receipt-item-form";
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
  totalCost: number;
  userCost: number;
  onUpdateTaxTip: (tax: number, tip: number) => Promise<void> | void;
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
  totalCost,
  userCost,
  onUpdateTaxTip,
  isCreator,
  scanStatus = "idle",
}: ReceiptItemsSectionProps) {
  const isScanning = scanStatus === "scanning";
  const userTax = Math.round(((receipt.tax) * (userCost / (totalCost || 1))) * 100) / 100;
  const userTip = receipt.tip / (receipt.groupMembers?.length ?? 1);

  const [editTax, setEditTax] = useState<string>(receipt.tax.toFixed(2));
  const [editTip, setEditTip] = useState<string>(receipt.tip.toFixed(2));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEditTax(receipt.tax.toFixed(2));
    setEditTip(receipt.tip.toFixed(2));
  }, [receipt.tax, receipt.tip]);

  const handleSaveTaxTip = async () => {
    const parsedTax = parseFloat(editTax);
    const parsedTip = parseFloat(editTip);
    if (Number.isNaN(parsedTax) || Number.isNaN(parsedTip)) return;
    setSaving(true);
    try {
      await onUpdateTaxTip(parsedTax, parsedTip);
    } finally {
      setSaving(false);
    }
  };

  // we probably want to include ALL items once Eric adds ability multiple ppl to claim the same item
  const unclaimedItems = receipt.items.filter((i) => !i.claimedBy);
  const canClaim = !!currentMemberId && unclaimedItems.length > 0;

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
              items={unclaimedItems}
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
        <section className="flex flex-row items-end justify-end px-6 pb-6 space-x-6 text-sm">

          <section className="flex flex-col items-end space-y-1">
            {isCreator ? (
              <>
                <div className="flex items-center justify-between w-52 text-muted-foreground space-x-2">
                  <span>Tax:</span>
                  <Input
                    type="number"
                    step="0.01"
                    className="h-7 w-28"
                    value={editTax}
                    onChange={(e) => setEditTax(e.target.value)}
                  />
                </div>
                <div className="flex items-center justify-between w-52 text-muted-foreground space-x-2">
                  <span>Tip:</span>
                  <Input
                    type="number"
                    step="0.01"
                    className="h-7 w-28"
                    value={editTip}
                    onChange={(e) => setEditTip(e.target.value)}
                  />
                </div>
                <div className="flex justify-end w-52 pt-1">
                  <Button
                    type="button"
                    size="sm"
                    disabled={saving}
                    onClick={handleSaveTaxTip}
                  >
                    {saving ? "Saving..." : "Save tax & tip"}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between w-40 text-muted-foreground">
                  <span>Tax:</span>
                  <span>{receipt.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between w-40 text-muted-foreground">
                  <span>Tip:</span>
                  <span>{receipt.tip.toFixed(2)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between w-40 text-muted-foreground">
              <span>Cost:</span>
              <span>{totalCost.toFixed(2)}</span>
            </div>
            <div className="w-40 pt-2 text-base font-bold border-t">
              <section className="flex justify-between">
                <span>Total:</span>
                <span>{(totalCost + receipt.tip + receipt.tax).toFixed(2)}</span>
              </section>
            </div>
          </section>

          <section className="flex flex-col items-end">
            <div className="flex justify-between w-40 text-muted-foreground">
              <span>Your Tax:</span>
              <span >${(userTax.toFixed(2))}</span>
            </div>
            <div className="flex justify-between w-40 text-muted-foreground">

              <span>Your tip:</span>
              <span >${userTip.toFixed(2)}</span>
            </div>
            <div className="flex justify-between w-40 text-muted-foreground">

              <span>Your Cost:</span>
              <span >${userCost.toFixed(2)}</span>
            </div>
            <div className="w-40 pt-2 text-base font-bold border-t">
              <section className="flex justify-between">
                <span>Your Owe:</span>
                <span style={{ backgroundColor: "#ace19f", color: "#000" }}>${(userCost + userTax + userTip).toFixed(2)}</span>
              </section>
            </div>
          </section>

        </section>
      </Card>
    </>
  );
}
