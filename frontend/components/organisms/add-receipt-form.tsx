"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";
type AddReceiptFormProps = {
  onAddReceipt: (input: { name: string; leaderName: string; receiptFile?: File }) => Promise<void> | void;
};

export function AddReceiptForm({
  onAddReceipt,
}: AddReceiptFormProps) {
  const [newLeaderName, setNewLeaderName] = useState("");
  const [newName, setNewName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;

    setSubmitting(true);
    try {
      const file = fileInputRef.current?.files?.[0];
      await onAddReceipt({ name: newName, leaderName: newLeaderName, receiptFile: file });
      setNewName("");
      setNewLeaderName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="bg-mochi-blueberry/20 border-mochi-blueberry/50 shadow-[3px_3px_0px_0px_hsl(var(--mochi-blueberry))]">
      <CardHeader>
        <CardTitle className="text-blue-700">Create Receipt</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-wrap gap-3">
          <Input
            placeholder="Receipt Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Input
            placeholder="Your Name"
            value={newLeaderName}
            onChange={(e) => setNewLeaderName(e.target.value)}
          />
          <Input
            ref={fileInputRef}
            type="file"
            accept="image/*"
          />
          <Button type="submit" disabled={submitting}>
            Add Receipt
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
