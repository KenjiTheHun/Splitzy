import { graphql } from "@/lib/graphql";
import { JOIN_SESSION } from "@/lib/constants";
import { useRouter } from "next/navigation";

type JoinSessionResponse = {
  joinSession: string; 
};
export default function JoinSessionButton({receiptId} : {receiptId: string}){
  const router = useRouter();

  const onClick = async ()=>{
    const result = await graphql(JOIN_SESSION, {receiptId}) as JoinSessionResponse
    console.log(result.joinSession);
    router.push(`/session/${result.joinSession}`)
  }

  return(
    <button className ="border px-2 py-1 text-sm" onClick = {onClick  }>JOIN SESSION</button>
  );
}