"use client";

import { graphql } from "@/lib/graphql";
import { useEffect, useState } from "react";
import {
  DELETE_RECEIPT_ITEM,
  UPDATE_RECEIPT_ITEM,
  ADD_RECEIPT_ITEM,
  DELETE_RECEIPT,
  ADD_RECEIPT,
  RECEIPTS_QUERY,
} from "@/lib/constants";
import type { Receipt, ReceiptItem } from "@/types/receipt";
import { AddReceiptForm } from "@/components/molecules/add-receipt-form";
import { ReceiptList } from "@/components/organisms/receipt-list";
import { ReceiptItemsSection } from "@/components/organisms/receipt-items-section";

export default function Home() {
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

  const handleAddReceipt = async (input: { name: string; total: number; tax: number; tip: number }) => {
    try {
      const data = await graphql<{ addReceipt: Receipt }>(ADD_RECEIPT, {
        input,
      });
      setReceipts((prev) => [...prev, data.addReceipt]);
      setSelectedId(data.addReceipt.id);
    } catch (e) {
      setError(String(e));
    }
  };

  const handleDeleteReceipt = async (id: string) => {
    try {
      await graphql(DELETE_RECEIPT, { id });
      setReceipts((prev) => prev.filter((r) => r.id !== id));
      if (selectedId === id) setSelectedId(null);
    } catch (e) {
      setError(String(e));
    }
  };

  const handleAddItem = async (input: { receiptId: string; food: string; cost: number }) => {
    try {
      const data = await graphql<{ addReceiptItem: ReceiptItem }>(ADD_RECEIPT_ITEM, {
        input,
      });
      setReceipts((prev) =>
        prev.map((r) =>
          r.id === input.receiptId
            ? { ...r, items: [...r.items, data.addReceiptItem] }
            : r,
        ),
      );
    } catch (e) {
      setError(String(e));
    }
  };

  const handleUpdateItem = async (input: { id: string; food?: string; cost?: number }) => {
    try {
      const data = await graphql<{ updateReceiptItem: ReceiptItem }>(
        UPDATE_RECEIPT_ITEM,
        {
          id: input.id,
          input: { food: input.food, cost: input.cost },
        },
      );
      if (data.updateReceiptItem) {
        setReceipts((prev) =>
          prev.map((r) => ({
            ...r,
            items: r.items.map((i) =>
              i.id === input.id ? data.updateReceiptItem! : i,
            ),
          })),
        );
      }
    } catch (e) {
      setError(String(e));
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await graphql(DELETE_RECEIPT_ITEM, { id });
      setReceipts((prev) =>
        prev.map((r) => ({
          ...r,
          items: r.items.filter((i) => i.id !== id),
        })),
      );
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
        selectedId={selectedId}
        onSelectReceipt={setSelectedId}
        onDeleteReceipt={handleDeleteReceipt}
      />

      {selectedReceipt && (
        <ReceiptItemsSection
          receipt={selectedReceipt}
          onAddItem={handleAddItem}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
        />
      )}
    </div>
  );
}
