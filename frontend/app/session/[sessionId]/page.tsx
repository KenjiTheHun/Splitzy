"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import EndSessionButton from "@/components/molecules/end-session-button";
import { graphql } from "@/lib/graphql";
import { RECEIPTS_QUERY } from "@/lib/constants";
import type { Receipt } from "@/types/receipt";
import { ReceiptItemsSection } from "@/components/organisms/receipt-items-section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";
import { Button } from "@/components/atoms/button";
import { useStompClient } from "@/hooks/use-stomp-client";
import { handleReceiptMessage } from "@/hooks/use-receipt-updates";
import { useReceiptScan } from "@/hooks/use-receipt-scan";
import { useReceiptItems } from "@/hooks/use-receipt-items";
import { JoinSessionDialog } from "@/components/molecules/join-session-dialog";

export default function Session() {
  const params = useParams();
  const sessionId = params?.sessionId;
  const sessionIdString = Array.isArray(sessionId) ? sessionId[0] : sessionId ?? "";

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [currentMemberId, setCurrentMemberId] = useState<string | null>(null);
  const [showJoinDialog, setShowJoinDialog] = useState(false);

  const loadReceipts = useCallback(async () => {
    try {
      const data = await graphql<{ receipts: Receipt[] }>(RECEIPTS_QUERY);
      const loadedReceipts = data?.receipts ?? [];
      setReceipts(loadedReceipts);
      setError(null);

      // If receipt already has items on load, clear scanning state
      const receipt = loadedReceipts.find((r) => r.id === sessionIdString);
      markIdleIfHasItems(receipt != null && receipt.items.length > 0);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [sessionIdString]);

  const { scanStatus, handleScanMessage, markIdleIfHasItems } = useReceiptScan({
    sessionId: sessionIdString,
    onCompleted: () => loadReceipts(),
    onFailed: (msg) => setError(msg),
  });

  const { handleAddItem, handleUpdateItem, handleDeleteItem, handleClaimItem, handleUnclaimItem } =
    useReceiptItems(setReceipts, setError, currentMemberId);

  const subscriptions = useMemo(
    () => [
      {
        topic: "/topic/app",
        callback: (body: string) => handleReceiptMessage(body, setReceipts),
      },
      {
        topic: `/topic/receipt-scans/${sessionIdString}`,
        callback: handleScanMessage,
      },
    ],
    [sessionIdString, handleScanMessage],
  );

  useStompClient(subscriptions);

  useEffect(() => {
    loadReceipts();
    const storedMember = localStorage.getItem(`member_${sessionIdString}`);
    if (storedMember) {
      try {
        const member = JSON.parse(storedMember);
        if (member?.id != null) {
          setCurrentMemberId(String(member.id));
          return;
        }
      } catch {}
    }
    setShowJoinDialog(true);
  }, [loadReceipts, sessionIdString]);

  const selectedReceipt = sessionIdString
    ? receipts.find((r) => r.id === sessionIdString)
    : receipts[0];

  if (loading) {
    return (
      <div className="w-full max-w-2xl mx-auto p-6 text-center">
        <p className="text-2xl font-bold text-primary animate-pulse">Loading session...</p>
      </div>
    );
  }

  if (error && scanStatus !== "failed") {
    return (
      <div className="w-full max-w-2xl mx-auto p-6 text-center">
        <p className="text-lg font-bold text-destructive">Oops! {error}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Session {sessionIdString}</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowJoinDialog(true)}>
            Switch User
          </Button>
          <EndSessionButton sessionId={sessionIdString} />
        </div>
      </div>

      {scanStatus === "failed" && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          Receipt scanning failed. You can add items manually below.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          {!selectedReceipt && scanStatus !== "scanning" && (
            <p className="text-muted-foreground">No receipt found for this session.</p>
          )}

          {(selectedReceipt || scanStatus === "scanning") && (
            <ReceiptItemsSection
              receipt={selectedReceipt ?? { id: sessionIdString, name: "Receipt", items: [], groupMembers: [], total: 0, tax: 0, tip: 0 }}
              onAddItem={handleAddItem}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              onClaimItem={handleClaimItem}
              onUnclaimItem={handleUnclaimItem}
              currentMemberId={currentMemberId}
              scanStatus={scanStatus}
            />
          )}
        </section>

        <aside>
          <Card className="bg-mochi-taro/20 border-mochi-taro/50 sticky top-6">
            <CardHeader>
              <CardTitle className="text-purple-700">Group Members</CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedReceipt || (selectedReceipt.groupMembers?.length ?? 0) === 0 ? (
                <p className="text-sm text-muted-foreground">No members have joined this receipt yet.</p>
              ) : (
                <ul className="space-y-2">
                  {selectedReceipt.groupMembers!.map((member) => (
                    <li
                      key={member.id}
                      className="rounded-lg border border-mochi-taro/40 bg-white/70 px-3 py-2 text-sm font-medium"
                    >
                      {member.name}
                      {String(member.id) === currentMemberId && (
                        <span className="ml-1 text-mochi-taro font-semibold">(me)</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      <JoinSessionDialog
        receiptId={sessionIdString}
        open={showJoinDialog}
        onJoined={(member) => {
          setCurrentMemberId(String(member.id));
          setShowJoinDialog(false);
          loadReceipts();
        }}
      />
    </div>
  );
}
