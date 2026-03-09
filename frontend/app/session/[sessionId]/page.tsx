"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import EndSessionButton from "@/components/molecules/end-session-button";
import { graphql } from "@/lib/graphql";
import { RECEIPTS_QUERY, UPDATE_RECEIPT_TAX_TIP } from "@/lib/constants";
import type { Receipt } from "@/types/receipt";
import { ReceiptItemsSection } from "@/components/organisms/receipt-items-section";
import { GroupMembersCard } from "@/components/organisms/group-members-card";
import { CostSummaryCard } from "@/components/organisms/cost-summary-card";
import { Button } from "@/components/atoms/button";
import { useStompClient } from "@/hooks/use-stomp-client";
import { handleReceiptItemEvent } from "@/hooks/use-receipt-updates";
import { useReceiptScan } from "@/hooks/use-receipt-scan";
import { useReceiptItems } from "@/hooks/use-receipt-items";
import { JoinSessionDialog } from "@/components/molecules/join-session-dialog";

export default function Session() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params?.sessionId;
  const sessionIdString = Array.isArray(sessionId) ? sessionId[0] : sessionId ?? "";

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [userCost, setUserCost] = useState<number>(0);

  const [currentMemberId, setCurrentMemberId] = useState<string | null>(null);
  const [showJoinDialog, setShowJoinDialog] = useState(false);

  const loadReceipts = useCallback(async (memberId: string | null) => {
    try {
      const data = await graphql<{ receipts: Receipt[] }>(RECEIPTS_QUERY);
      const loadedReceipts = data?.receipts ?? [];
      setReceipts(loadedReceipts);
      setError(null);

      const receipt = loadedReceipts.find((r) => r.id === sessionIdString);
      const total = receipt?.items.reduce((sum, item) => sum + (item.cost ?? 0), 0) ?? 0;
      setTotal(total);
      console.log(receipt) 
      const userCost = receipt?.items.reduce((sum, item) => {
        const claims = item.claimedBy ?? [];
        console.log("claims: ", claims);
        const userClaimed = claims.some((c) => c.id === memberId);
        console.log("userclaims: ", userClaimed, memberId);
        if (!userClaimed || claims.length === 0) return sum;
        return sum + (item.cost ?? 0) / claims.length;
      }, 0) ?? 0;
      console.log("this is the userCost: ", userCost);
      setUserCost(userCost);

      markIdleIfHasItems(receipt != null && receipt.items.length > 0);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [sessionIdString]);

  const { scanStatus, handleScanMessage, markIdleIfHasItems } = useReceiptScan({
    sessionId: sessionIdString,
    onCompleted: () => loadReceipts(currentMemberId),
    onFailed: (msg) => setError(msg),
  });

  const { handleAddItem, handleUpdateItem, handleDeleteItem, handleClaimItem, handleUnclaimItem } =
    useReceiptItems(setReceipts, setError, currentMemberId);

  const handleTaxTipUpdated = useCallback((body: string) => {
    try {
      const { tax, tip, total: newTotal } = JSON.parse(body);
      setReceipts((prev) =>
        prev.map((r) =>
          String(r.id) === sessionIdString ? { ...r, tax, tip, total: newTotal } : r,
        ),
      );
    } catch {}
  }, [sessionIdString]);

  const handleMemberJoined = useCallback((body: string) => {
    const parts = body.split("::");
    const memberId = parts[0];
    const memberName = parts[1];
    if (!memberId || !memberName) return;

    setReceipts((prev) =>
      prev.map((r) => {
        if (String(r.id) !== sessionIdString) return r;
        // Skip if member already in list
        if (r.groupMembers?.some((m) => String(m.id) === memberId)) return r;
        return {
          ...r,
          groupMembers: [...(r.groupMembers ?? []), { id: memberId, name: memberName }],
        };
      }),
    );
  }, [sessionIdString]);

  const subscriptions = useMemo(
    () => [
      {
        topic: `/topic/receipt-items/${sessionIdString}`,
        callback: (body: string) =>
          handleReceiptItemEvent(
            body,
            sessionIdString,
            setReceipts,
            setTotal,
            setUserCost,
            currentMemberId,
          ),
      },
      {
        topic: `/topic/receipt-scans/${sessionIdString}`,
        callback: handleScanMessage,
      },
      {
        topic: `/topic/members/${sessionIdString}`,
        callback: handleMemberJoined,
      },
      {
        topic: `/topic/tax-tip/${sessionIdString}`,
        callback: handleTaxTipUpdated,
      },
      {
        topic: `/topic/session-ended/${sessionIdString}`,
        callback: () => router.push("/"),
      },
    ],
    [sessionIdString, handleScanMessage, handleMemberJoined, handleTaxTipUpdated, router, currentMemberId],
  );

  useStompClient(subscriptions);

  useEffect(() => {
    let memberId: string | null = null;

    const storedMember = localStorage.getItem(`member_${sessionIdString}`);
    if (storedMember) {
      try {
        const member = JSON.parse(storedMember);
        if (member?.id != null) {
          memberId = String(member.id);
          setCurrentMemberId(memberId);
        }
      } catch {}
    }

    if (!memberId) setShowJoinDialog(true);

    loadReceipts(memberId);
  }, [sessionIdString]);

  const selectedReceipt = sessionIdString
    ? receipts.find((r) => r.id === sessionIdString)
    : receipts[0];

  const isCreator =
    !!currentMemberId &&
    !!selectedReceipt?.groupLeader &&
    String(selectedReceipt.groupLeader.id) === currentMemberId;

  const handleUpdateTaxTip = useCallback(
    async (tax: number, tip: number) => {
      if (!selectedReceipt || !currentMemberId) return;
      try {
        const data = await graphql<{
          updateReceiptTaxAndTip: { id: string; total: number; tax: number; tip: number };
        }>(UPDATE_RECEIPT_TAX_TIP, {
          receiptId: selectedReceipt.id,
          tax,
          tip,
          memberId: currentMemberId,
        });
        const updated = data.updateReceiptTaxAndTip;
        setReceipts((prev) =>
          prev.map((r) =>
            r.id === updated.id ? { ...r, tax: updated.tax, tip: updated.tip, total: updated.total } : r,
          ),
        );
      } catch (e) {
        setError(String(e));
      }
    },
    [selectedReceipt, currentMemberId],
  );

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
          <Button variant="outline" size="sm" onClick={() => router.push("/")}>
            Home
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowJoinDialog(true)}>
            Switch User
          </Button>
          {isCreator && <EndSessionButton sessionId={sessionIdString} />}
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
              isCreator={isCreator}
              scanStatus={scanStatus}
            />
          )}
        </section>

        <aside>
          <div className="sticky top-6 space-y-4">
            <GroupMembersCard
              members={selectedReceipt?.groupMembers ?? []}
              currentMemberId={currentMemberId}
            />
            {selectedReceipt && (
              <CostSummaryCard
                receipt={selectedReceipt}
                totalCost={total}
                userCost={userCost}
                isCreator={isCreator}
                onUpdateTaxTip={handleUpdateTaxTip}
              />
            )}
          </div>
        </aside>
      </div>

      <JoinSessionDialog
        receiptId={sessionIdString}
        open={showJoinDialog}
        onJoined={(member) => {
          const newMemberId = String(member.id);
          setCurrentMemberId(newMemberId);
          setShowJoinDialog(false);
          loadReceipts(newMemberId);
        }}
        onClose={currentMemberId ? () => setShowJoinDialog(false) : () => router.push("/")}
      />
    </div>
  );
}
