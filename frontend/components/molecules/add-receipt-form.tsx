"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";
type AddReceiptFormProps = {
  onAddReceipt: (input: { name: string; leaderName: string}) => Promise<void> | void;
};

export function AddReceiptForm({
  onAddReceipt,
}: AddReceiptFormProps) {
  const [newLeaderName, setNewLeaderName] = useState("");
  const [newName, setNewName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;

    setSubmitting(true);
    try {
      await onAddReceipt({ name: newName, leaderName: newLeaderName});
      setNewName("");
      setNewLeaderName("");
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
            placeholder="Receipt Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Input
            placeholder="Your Name"
            value={newLeaderName}
            onChange={(e) => setNewLeaderName(e.target.value)}
          />
          <Button type="submit" disabled={submitting}>
            Add Receipt
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
