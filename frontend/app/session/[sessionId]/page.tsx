"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import EndSessionButton from "@/components/molecules/end-session-button";
import { Client } from "@stomp/stompjs";
import { graphql } from "@/lib/graphql";
import {
  RECEIPTS_QUERY,
  ADD_RECEIPT_ITEM,
  UPDATE_RECEIPT_ITEM,
  DELETE_RECEIPT_ITEM,
} from "@/lib/constants";
import type { Receipt, ReceiptItem } from "@/types/receipt";
import { ReceiptItemsSection } from "@/components/organisms/receipt-items-section";

export default function Session() {
  const params = useParams();
  // const searchParams = useSearchParams();
  const sessionId = params?.sessionId;
  const sessionIdString = Array.isArray(sessionId) ? sessionId[0] : sessionId ?? "";
  // const receiptId = searchParams.get("receiptId");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [receipts, setReceipts] = useState<Receipt[]>([]);


  useEffect(()=>{
      const client = new Client({
    brokerURL: "ws://localhost:8080/ws",
    debug: (str) => console.log(str),
    onConnect: () => {
      console.log("Connected!");
      client.subscribe("/topic/app", (msg) => {
        console.log("Received:", msg.body);
        const parts = msg.body.split("::")
        const receiptId  = parts[0];
        if (receiptId == sessionId){
          console.log("dis is true");
          const itemName = parts[1];
          const cost =  Number(parts[2]);
          const itemId = parts[3]
          const deletionState= parts[4]
          if (deletionState === "false"){
            setReceipts((prev) =>
              prev.map((r) => {
                if (r.id !== receiptId) return r;

                const itemExists = r.items.some((i) => i.id === itemId);

                return {
                  ...r,
                  items: itemExists
                    ? r.items.map((i) =>
                        i.id === itemId ? { ...i, food: itemName, cost } : i
                      )
                    : [...r.items, { id: itemId, receiptId, food: itemName, cost }],
                };
              })
            );
          }else{
            setReceipts((prev) =>
              prev.map((r) => {
                  if (String(r.id) !== String(receiptId)) return r;

                  return {
                      ...r,
                      items: r.items.filter((i) => String(i.id) !== String(itemId)),
                  };
              })
          );
          }

        }

      });
    },

      });
    client.activate();
    return () => {
      if (client.active) {
        client.deactivate();
      }
    };
  }, [])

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
  

  
  const selectedReceipt = sessionId
          ? receipts.find((r) => r.id === sessionId)
          : receipts[0];
  const handleAddItem = async (input: { receiptId: string; food: string; cost: number }) => {
    try {
      const data = await graphql<{ addReceiptItem: ReceiptItem }>(ADD_RECEIPT_ITEM, {
        input,
      });
      // setReceipts((prev) =>
      //   prev.map((r) =>
      //     r.id === input.receiptId
      //       ? { ...r, items: [...r.items, data.addReceiptItem] }
      //       : r,
      //   ),
      // );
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
      // if (data.updateReceiptItem) {
      //   setReceipts((prev) =>
      //     prev.map((r) => ({
      //       ...r,
      //       items: r.items.map((i) =>
      //         i.id === input.id ? data.updateReceiptItem! : i,
      //       ),
      //     })),
      //   );
      // }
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

  if (loading) {
    return (
      <div className="w-full max-w-2xl mx-auto p-6 text-center">
        <p className="text-2xl font-bold text-primary animate-pulse">Loading session...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto p-6 text-center">
        <p className="text-lg font-bold text-destructive">Oops! {error}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Session {sessionIdString}</h1>
        <EndSessionButton sessionId={sessionIdString} />
      </div>

      {!selectedReceipt && (
        <p className="text-muted-foreground">No receipt found for this session.</p>
      )}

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