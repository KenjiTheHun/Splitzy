"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

type AddReceiptFormProps = {
  onAddReceipt: (input: { name: string; leaderName: string; receiptFile?: File }) => Promise<void> | void;
};

export function AddReceiptForm({
  onAddReceipt,
}: AddReceiptFormProps) {
  const [newLeaderName, setNewLeaderName] = useState("");
  const [newName, setNewName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;

    const file = fileInputRef.current?.files?.[0];
    if (file && file.size > MAX_FILE_SIZE_BYTES) {
      setFileError(`File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max size is ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }
    setFileError(null);

    setSubmitting(true);
    try {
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
            onChange={() => setFileError(null)}
          />
          {fileError && (
            <p className="w-full text-sm text-destructive">{fileError}</p>
          )}
          <Button type="submit" disabled={submitting}>
            Add Receipt
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
