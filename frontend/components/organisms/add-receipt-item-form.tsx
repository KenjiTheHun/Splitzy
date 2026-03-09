"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";

type AddReceiptItemFormProps = {
  onAddItem: (input: { food: string; cost: number }) => Promise<void> | void;
};

export function AddReceiptItemForm({
  onAddItem,
}: AddReceiptItemFormProps) {
  const [food, setFood] = useState("");
  const [cost, setCost] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!food || !cost) return;
    const parsedCost = parseFloat(cost);
    if (Number.isNaN(parsedCost)) return;

    setSubmitting(true);
    try {
      await onAddItem({ food, cost: parsedCost });
      setFood("");
      setCost("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="bg-mochi-mango/20 border-mochi-mango/50 shadow-[3px_3px_0px_0px_hsl(var(--mochi-mango))] hover:shadow-[4px_4px_0px_0px_hsl(var(--mochi-mango))]">
      <CardHeader>
        <CardTitle className="text-amber-700">Add line item</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex gap-3 flex-wrap">
          <Input
            placeholder="Food"
            value={food}
            onChange={(e) => setFood(e.target.value)}
          />
          <Input
            type="number"
            step="0.01"
            placeholder="Cost"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
          />
          <Button
            type="submit"
            disabled={submitting}
            variant="ghost"
            className="shadow-none bg-mochi-mango/70 text-black shadow-[3px_3px_0px_0px_hsl(var(--mochi-mango))] hover:brightness-110 hover:shadow-[4px_4px_0px_0px_hsl(var(--mochi-mango))]"
          >
            Add Item
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
