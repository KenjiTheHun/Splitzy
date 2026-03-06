"use client";

import { graphql } from "@/lib/graphql";
import { END_SESSION } from "@/lib/constants";
import { Button } from "@/components/atoms/button";
import { useRouter } from "next/navigation";

type EndSessionResponse = {
  endSession?: boolean;
};

export default function EndSessionButton({
  sessionId,
}: {
  sessionId: string;
}) {
  const router = useRouter();

  const onClick = async () => {
    const result = (await graphql(END_SESSION, {
      sessionId,
    })) as EndSessionResponse;

    if (result?.endSession) {
      router.push("/");
    }
  };

  return (
    <Button variant="destructive" size="sm" onClick={onClick}>
      End session
    </Button>
  );
}