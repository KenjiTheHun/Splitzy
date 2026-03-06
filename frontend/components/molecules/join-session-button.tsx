import { Button } from "../ui/button";
import { graphql } from "@/lib/graphql";
import { JOIN_SESSION } from "@/utils/constants";
import { useRouter } from "next/navigation";
import { resumeToPipeableStream } from "react-dom/server";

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