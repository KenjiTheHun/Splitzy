import { Button } from "../ui/button";
import { graphql } from "@/lib/graphql";
import { END_SESSION, JOIN_SESSION } from "@/utils/constants";
import { useRouter } from "next/navigation";
import { resumeToPipeableStream } from "react-dom/server";

type EndSessionResponse = {
  joinSession: string; 
};
export default function EndSessionButton ({sessionId} : {sessionId: string}){
  const router = useRouter();

  const onClick = async ()=>{
    const result = await graphql(END_SESSION, {sessionId : sessionId}) as EndSessionResponse
    console.log(result);
  }


  return(

    <button className ="border px-2 py-1 text-sm" onClick = {onClick}>END SESSION</button>

  );



}