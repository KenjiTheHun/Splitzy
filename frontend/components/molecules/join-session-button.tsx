import { Button } from "../ui/button";
import { graphql } from "@/lib/graphql";
import { JOIN_SESSION } from "@/utils/constants";
export function JoinSessionButton({receiptId} : {receiptId: String}){
  const payload = {
    query: JOIN_SESSION,
    variables: {
      "receiptId": receiptId
    }
  }
  const onClick = async ()=>{
    const response = await graphql(JOIN_SESSION, {receiptId});
    const result = await response;  
  }


  return(

    <button className ="border px-2 py-1 text-sm" onClick = {onClick  }>JOIN SESSION</button>

  );



}