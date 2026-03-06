"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";
type AddReceiptFormProps = {
  onAddReceipt: (input: { name: string; total: number; tax: number; tip: number }) => Promise<void> | void;
};

export function AddReceiptForm({
  onAddReceipt,
}: AddReceiptFormProps) {
  const [newName, setNewName] = useState("");
  const [newTotal, setNewTotal] = useState("");
  const [newTax, setNewTax] = useState("");
  const [newTip, setNewTip] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const total = parseFloat(newTotal);
    const tax = parseFloat(newTax);
    const tip = parseFloat(newTip);
    if (!newName || Number.isNaN(total) || Number.isNaN(tax) || Number.isNaN(tip)) return;

    setSubmitting(true);
    try {
      await onAddReceipt({ name: newName, total, tax, tip });
      setNewName("");
      setNewTotal("");
      setNewTax("");
      setNewTip("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="bg-mochi-blueberry/20 border-mochi-blueberry/50">
      <CardHeader>
        <CardTitle className="text-blue-700">Create Receipt</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-wrap gap-3">
          <Input
            placeholder="Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Input
            type="number"
            step="0.01"
            placeholder="Total"
            value={newTotal}
            onChange={(e) => setNewTotal(e.target.value)}
          />
          <Input
            type="number"
            step="0.01"
            placeholder="Tax"
            value={newTax}
            onChange={(e) => setNewTax(e.target.value)}
          />
          <Input
            type="number"
            step="0.01"
            placeholder="Tip"
            value={newTip}
            onChange={(e) => setNewTip(e.target.value)}
          />
          <Button type="submit" disabled={submitting}>
            Add Receipt
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
