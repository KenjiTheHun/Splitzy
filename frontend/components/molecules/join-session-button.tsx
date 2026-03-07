import { graphql } from "@/lib/graphql";
// import { JOIN_SESSION } from "@/lib/constants";
import { useRouter } from "next/navigation";
import { Button } from "@/components/atoms/button";

type JoinSessionResponse = {
  joinSession: string; 
};
export default function JoinSessionButton({receiptId} : {receiptId: string}){
  const router = useRouter();

  const onClick = async ()=>{
    const result = await graphql(JOIN_SESSION, {receiptId}) as JoinSessionResponse
    console.log(result.joinSession);
    router.push(`/session/${result.joinSession}?receiptId=${receiptId}`)
  }

  return (
    <Button variant="outline" size="sm" onClick={onClick}>
      Join session
    </Button>
  );
}