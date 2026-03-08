import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import type { ScanStatus } from "@/components/organisms/receipt-items-section";

type UseReceiptScanOptions = {
  sessionId: string;
  onCompleted: () => void;
  onFailed: (error: string) => void;
};

export function useReceiptScan({ sessionId, onCompleted, onFailed }: UseReceiptScanOptions) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [scanStatus, setScanStatus] = useState<ScanStatus>(() =>
    searchParams.get("scanning") === "true" ? "scanning" : "idle"
  );

  const clearScanningParam = () => {
    router.replace(`/session/${sessionId}`, { scroll: false });
  };

  const finishScan = (status: ScanStatus) => {
    setScanStatus(status);
    clearScanningParam();
  };

  // Clear ?scanning=true from URL when status becomes idle
  useEffect(() => {
    if (scanStatus === "idle" && searchParams.get("scanning") === "true") {
      router.replace(`/session/${sessionId}`, { scroll: false });
    }
  }, [scanStatus, searchParams, router, sessionId]);

  // Mark scan as idle if receipt already has items (e.g. page reload)
  const markIdleIfHasItems = (hasItems: boolean) => {
    if (hasItems) {
      setScanStatus((prev) => (prev === "scanning" ? "idle" : prev));
    }
  };

  const handleScanMessage = (body: string) => {
    let status: string;
    try {
      const event = JSON.parse(body);
      status = event.status ?? event.type ?? body;
    } catch {
      status = body.toUpperCase();
    }

    if (status.includes("PROCESSING")) {
      setScanStatus("scanning");
    } else if (status.includes("COMPLETED")) {
      finishScan("completed");
      onCompleted();
    } else if (status.includes("FAILED")) {
      finishScan("failed");
      onFailed("Receipt scanning failed. You can add items manually.");
    }
  };

  return { scanStatus, handleScanMessage, markIdleIfHasItems };
}
