import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import type { ScanStatus } from "@/components/organisms/receipt-items-section";

const SCAN_TIMEOUT_MS = 60_000;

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

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimeout_ = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const clearScanningParam = () => {
    router.replace(`/session/${sessionId}`, { scroll: false });
  };

  const finishScan = useCallback((status: ScanStatus) => {
    clearTimeout_();
    setScanStatus(status);
    clearScanningParam();
  }, [sessionId, router]);

  useEffect(() => {
    if (scanStatus !== "scanning") {
      clearTimeout_();
      return;
    }

    timeoutRef.current = setTimeout(() => {
      setScanStatus("failed");
      clearScanningParam();
      onFailed("Receipt scanning timed out. You can add items manually.");
    }, SCAN_TIMEOUT_MS);

    return clearTimeout_;
  }, [scanStatus]);

  useEffect(() => {
    if (scanStatus === "idle" && searchParams.get("scanning") === "true") {
      router.replace(`/session/${sessionId}`, { scroll: false });
    }
  }, [scanStatus, searchParams, router, sessionId]);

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
