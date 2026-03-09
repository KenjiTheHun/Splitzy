"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";
import type { Receipt } from "@/types/receipt";

type CostSummaryCardProps = {
  receipt: Receipt;
  totalCost: number;
  userCost: number;
};

export function CostSummaryCard({ receipt, totalCost, userCost }: CostSummaryCardProps) {
  const userTax =
    Math.round(((receipt.tax ?? 0) * (userCost / (totalCost || 1))) * 100) / 100;
  const userTip = (receipt.tip ?? 0) / (receipt.groupMembers?.length || 1 || 1);

  return (
    <Card className="bg-mochi-melon/20 border-mochi-melon/50 shadow-[3px_3px_0px_0px_hsl(var(--mochi-melon))] hover:shadow-[4px_4px_0px_0px_hsl(var(--mochi-melon))]">
      <CardHeader>
        <CardTitle className="text-emerald-700">Cost Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <section className="flex flex-col items-end">
          <div className="flex justify-between w-40 text-muted-foreground">
            <span>Tax:</span>
            <span>{(receipt.tax ?? 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between w-40 text-muted-foreground">
            <span>Tip:</span>
            <span>{(receipt.tip ?? 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between w-40 text-muted-foreground">
            <span>Cost:</span>
            <span>{totalCost.toFixed(2)}</span>
          </div>
          <div className="w-40 pt-2 text-base font-bold border-t">
            <section className="flex justify-between">
              <span>Total:</span>
              <span>{(totalCost + (receipt.tip ?? 0) + (receipt.tax ?? 0)).toFixed(2)}</span>
            </section>
          </div>
        </section>

        <section className="flex flex-col items-end">
          <div className="flex justify-between w-40 text-muted-foreground">
            <span>Your Tax:</span>
            <span>${userTax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between w-40 text-muted-foreground">
            <span>Your Tip:</span>
            <span>${userTip.toFixed(2)}</span>
          </div>
          <div className="flex justify-between w-40 text-muted-foreground">
            <span>Your Cost:</span>
            <span>${userCost.toFixed(2)}</span>
          </div>
          <div className="w-40 pt-2 text-base font-bold border-t">
            <section className="flex justify-between">
              <span>Your Owe:</span>
              <span className="rounded-md bg-mochi-melon px-1.5 text-black">
                ${(userCost + userTax + userTip).toFixed(2)}
              </span>
            </section>
          </div>
        </section>
      </CardContent>
    </Card>
  );
}

