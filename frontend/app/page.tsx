"use client";

import { graphql } from "@/lib/graphql";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DELETE_RECEIPT,
  ADD_RECEIPT,
  RECEIPTS_QUERY,
  JOIN_SESSION,
} from "@/lib/constants";
import type { Receipt } from "@/types/receipt";
import { AddReceiptForm } from "@/components/molecules/add-receipt-form";
import { ReceiptList } from "@/components/organisms/receipt-list";

export default function Home() {
  const router = useRouter();
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReceipts = async () => {
    try {
      const data = await graphql<{ receipts: Receipt[] }>(RECEIPTS_QUERY);
      setReceipts(data?.receipts ?? []);
      setError(null);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReceipts();
  }, []);

  const selectedReceipt = receipts.find((r) => r.id === selectedId);

  const handleAddReceipt = async (input: { name: string; leaderName: string; receiptFile?: File }) => {
    try {
      const { receiptFile, ...receiptInput } = input;
      const data = await graphql<{ addReceipt: Receipt }>(ADD_RECEIPT, {
        input: receiptInput,
      });
      const newReceipt = data.addReceipt;
      setReceipts((prev) => [...prev, newReceipt]);

      // Auto-join the creator as group leader
      const joinResult = await graphql<{
        joinSession: { id: string; name: string; isVegan: boolean; isVegetarian: boolean };
      }>(JOIN_SESSION, {
        receiptId: newReceipt.id,
        name: input.leaderName,
        isVegan: false,
        isVegetarian: false,
      });

      if (joinResult?.joinSession) {
        localStorage.setItem(`member_${newReceipt.id}`, JSON.stringify(joinResult.joinSession));
      }

      if (receiptFile) {
        const formData = new FormData();
        formData.append("file", receiptFile);
        await fetch(`/api/receipts/${newReceipt.id}/scan`, {
          method: "POST",
          body: formData,
        });

        // Redirect to session with scanning indicator
        router.push(`/session/${newReceipt.id}?scanning=true`);
      } else {
        // Redirect to session without scanning
        router.push(`/session/${newReceipt.id}`);
      }
    } catch (e) {
      setError(String(e));
    }
  };

  const handleDeleteReceipt = async (id: string) => {
    try {
      await graphql(DELETE_RECEIPT, { id });
      setReceipts((prev) => prev.filter((r) => r.id !== id));
    } catch (e) {
      setError(String(e));
    }
  };

  if (loading)
    return (
      <div className="w-full max-w-2xl mx-auto p-6 text-center">
        <p className="text-2xl font-bold text-primary animate-pulse">Loading your receipts...</p>
      </div>
    );
  if (error)
    return (
      <div className="w-full max-w-2xl mx-auto p-6 text-center">
        <p className="text-lg font-bold text-destructive">Oops! {error}</p>
      </div>
    );

  return (
    <div className="w-full max-w-2xl mx-auto p-6 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-extrabold tracking-tight">
          <span className="text-blue-500">S</span>
          <span className="text-emerald-500">p</span>
          <span className="text-amber-500">l</span>
          <span className="text-purple-500">i</span>
          <span className="text-blue-500">t</span>
          <span className="text-emerald-500">z</span>
          <span className="text-amber-500">y</span>
        </h1>
        <p className="text-muted-foreground text-lg font-medium">
          Split bills with your friends, no drama attached
        </p>
      </div>

      <AddReceiptForm
        onAddReceipt={handleAddReceipt}
      />

      <ReceiptList
        receipts={receipts}
        onDeleteReceipt={handleDeleteReceipt}
      />
    </div>
  );
}
