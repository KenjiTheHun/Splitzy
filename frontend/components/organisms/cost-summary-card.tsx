"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";
import { Input } from "@/components/atoms/input";
import { Button } from "@/components/atoms/button";
import type { Receipt } from "@/types/receipt";

type CostSummaryCardProps = {
  receipt: Receipt;
  totalCost: number;
  userCost: number;
  isCreator: boolean;
  onUpdateTaxTip: (tax: number, tip: number) => Promise<void> | void;
};

export function CostSummaryCard({
  receipt,
  totalCost,
  userCost,
  isCreator,
  onUpdateTaxTip,
}: CostSummaryCardProps) {
  const taxValue = receipt.tax ?? 0;
  const tipValue = receipt.tip ?? 0;

  const userTax =
    Math.round((taxValue * (userCost / (totalCost || 1))) * 100) / 100;
  const userTip = tipValue / (receipt.groupMembers?.length || 1);

  const [editTax, setEditTax] = useState<string>(taxValue.toFixed(2));
  const [editTip, setEditTip] = useState<string>(tipValue.toFixed(2));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEditTax(taxValue.toFixed(2));
    setEditTip(tipValue.toFixed(2));
  }, [taxValue, tipValue]);

  const handleSaveTaxTip = async () => {
    const parsedTax = parseFloat(editTax);
    const parsedTip = parseFloat(editTip);
    if (Number.isNaN(parsedTax) || Number.isNaN(parsedTip)) return;

    // Clamp to zero so tax/tip never go below 0
    const safeTax = Math.max(0, parsedTax);
    const safeTip = Math.max(0, parsedTip);

    setEditTax(safeTax.toFixed(2));
    setEditTip(safeTip.toFixed(2));

    setSaving(true);
    try {
      await onUpdateTaxTip(safeTax, safeTip);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="bg-mochi-melon/20 border-mochi-melon/50 shadow-[3px_3px_0px_0px_hsl(var(--mochi-melon))] hover:shadow-[4px_4px_0px_0px_hsl(var(--mochi-melon))]">
      <CardHeader>
        <CardTitle className="text-emerald-700">Cost Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {/* Top: total cost + tax/tip (all aligned in one column) */}
        <section className="flex flex-col items-stretch space-y-2">
          <div className="flex justify-between w-full max-w-[220px] text-muted-foreground ml-auto">
            <span>Cost:</span>
            <span>{totalCost.toFixed(2)}</span>
          </div>

          {isCreator ? (
            <>
              <div className="flex items-center justify-between w-full max-w-[220px] text-muted-foreground space-x-2 ml-auto">
                <span>Tax:</span>
                <Input
                  type="number"
                  step="0.01"
                  className="h-7 w-24 text-right"
                  value={editTax}
                  onChange={(e) => setEditTax(e.target.value)}
                />
              </div>
              <div className="flex items-center justify-between w-full max-w-[220px] text-muted-foreground space-x-2 ml-auto">
                <span>Tip:</span>
                <Input
                  type="number"
                  step="0.01"
                  className="h-7 w-24 text-right"
                  value={editTip}
                  onChange={(e) => setEditTip(e.target.value)}
                />
              </div>
              <div className="flex justify-end w-full max-w-[220px] pt-1 ml-auto">
                <Button
                  type="button"
                  size="sm"
                  disabled={saving}
                  onClick={handleSaveTaxTip}
                  className="h-7 px-3 bg-mochi-melon/70 text-black shadow-[2px_2px_0px_0px_hsl(var(--mochi-melon))] hover:brightness-110 hover:shadow-[3px_3px_0px_0px_hsl(var(--mochi-melon))]"
                >
                  {saving ? "Saving..." : "Save tax & tip"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between w-full max-w-[220px] text-muted-foreground ml-auto">
                <span>Tax:</span>
                <span>{taxValue.toFixed(2)}</span>
              </div>
              <div className="flex justify-between w-full max-w-[220px] text-muted-foreground ml-auto">
                <span>Tip:</span>
                <span>{tipValue.toFixed(2)}</span>
              </div>
            </>
          )}

          <div className="w-full max-w-[220px] pt-1 text-base font-bold border-t ml-auto">
            <div className="flex justify-between">
              <span>Total:</span>
              <span>{(totalCost + tipValue + taxValue).toFixed(2)}</span>
            </div>
          </div>
        </section>

        {/* Bottom: "your owe" directly under total (same width/alignment) */}
        <section className="flex flex-col items-stretch space-y-1">
          <div className="flex justify-between w-full max-w-[220px] text-muted-foreground ml-auto">
            <span>Your Tax:</span>
            <span>${userTax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between w-full max-w-[220px] text-muted-foreground ml-auto">
            <span>Your Tip:</span>
            <span>${userTip.toFixed(2)}</span>
          </div>
          <div className="flex justify-between w-full max-w-[220px] text-muted-foreground ml-auto">
            <span>Your Cost:</span>
            <span>${userCost.toFixed(2)}</span>
          </div>
          <div className="w-full max-w-[220px] pt-1 text-base font-bold border-t ml-auto">
            <div className="flex justify-between">
              <span>Your Owe:</span>
              <span className="rounded-md bg-mochi-melon px-1.5 text-black">
                ${(userCost + userTax + userTip).toFixed(2)}
              </span>
            </div>
          </div>
        </section>
      </CardContent>
    </Card>
  );
}

