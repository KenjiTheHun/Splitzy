"use client";

import { graphql } from "@/lib/graphql";
import { DELETE_RECEIPT } from "@/lib/constants";
import { Button } from "@/components/atoms/button";
import { useRouter } from "next/navigation";

type DeleteReceiptResponse = {
  deleteReceipt: boolean;
};

export default function EndSessionButton({
  sessionId,
}: {
  sessionId: string;
}) {
  const router = useRouter();

  const onClick = async () => {
    const result = (await graphql(DELETE_RECEIPT, {
      id: sessionId,
    })) as DeleteReceiptResponse;

    if (result?.deleteReceipt) {
      router.push("/");
    }
  };

  return (
    <Button variant="destructive" size="sm" onClick={onClick}>
      End session
    </Button>
  );
}