import { graphql } from "@/lib/graphql";
import { END_SESSION } from "@/lib/constants";
import { Button } from "@/components/atoms/button";

type EndSessionResponse = {
  endSession?: string;
};

export default function EndSessionButton({
  sessionId,
}: {
  sessionId: string;
}) {
  const onClick = async () => {
    const result = (await graphql(END_SESSION, {
      sessionId,
    })) as EndSessionResponse;
    console.log(result);
  };

  return (
    <Button variant="destructive" size="sm" onClick={onClick}>
      End session
    </Button>
  );
}