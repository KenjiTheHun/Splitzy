import { useState } from "react";
import { graphql } from "@/lib/graphql";
import {
  ADD_RECEIPT_ITEM,
  UPDATE_RECEIPT_ITEM,
  DELETE_RECEIPT_ITEM,
  CLAIM_RECEIPT_ITEM,
  UNCLAIM_RECEIPT_ITEM,
} from "@/lib/constants";
import type { Receipt, ReceiptItem } from "@/types/receipt";

export function useReceiptItems(
  setReceipts: React.Dispatch<React.SetStateAction<Receipt[]>>,
  setError: (error: string) => void,
  currentMemberId: string | null,
) {
  const handleAddItem = async (input: { receiptId: string; food: string; cost: number }) => {
    try {
      await graphql<{ addReceiptItem: ReceiptItem }>(ADD_RECEIPT_ITEM, { input });
    } catch (e) {
      setError(String(e));
    }
  };

  const handleUpdateItem = async (input: { id: string; food?: string; cost?: number }) => {
    try {
      await graphql<{ updateReceiptItem: ReceiptItem }>(UPDATE_RECEIPT_ITEM, {
        id: input.id,
        input: { food: input.food, cost: input.cost },
      });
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

  const handleClaimItem = async (itemId: string) => {
    try {
      await graphql(CLAIM_RECEIPT_ITEM, {
        receiptItemId: itemId,
        memberId: currentMemberId,
      });
    } catch (e) {
      setError(String(e));
    }
  };

  const handleUnclaimItem = async (itemId: string) => {
    try {
      await graphql(UNCLAIM_RECEIPT_ITEM, {
        receiptItemId: itemId,
        memberId: currentMemberId,
      });
    } catch (e) {
      setError(String(e));
    }
  };

  return { handleAddItem, handleUpdateItem, handleDeleteItem, handleClaimItem, handleUnclaimItem };
}
