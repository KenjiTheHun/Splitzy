'use client'
import { useEffect,useState } from "react";
import { useRouter } from "next/router";
import EndSessionButton from "@/components/molecules/end-session-button";
import { Client } from '@stomp/stompjs';
import { graphql } from "@/lib/graphql";
import { RECEIPTS_QUERY } from "@/utils/constants";


export default function Session(){

  type Receipt = {
      id: string;
      name: string;
      total: number;
      tax: number;
      tip: number;
      items: ReceiptItem[];
  };

  type ReceiptItem = {
      id: string;
      food: string;
      cost: number;
      receiptId: string;
  };

  const router = useRouter();
  
  // 1. Destructure the ID exactly as you named the file bracket: [sessionId]
  const { sessionId } = router.query;
  const sessionIdString = Array.isArray(sessionId) ? sessionId[0] : sessionId ?? "";
  const [error, setError] = useState<string | null>(null);

  useEffect(()=>{
      const client = new Client({
    brokerURL: "ws://localhost:8080/ws",
    debug: (str) => console.log(str),
    onConnect: () => {
      console.log("Connected!");
      client.subscribe("/topic/app", (msg) => {
        console.log("Received:", msg);
      });
    },

      });
    client.activate();
    return () => {
      if (client.active) {
        client.deactivate();
      }
    };
  }, [])

  const [receipts, setReceipts] = useState<Receipt[]>([]);


  const loadReceipts = async () => {
      try {
          const data = await graphql<{ receipts: Receipt[] }>(RECEIPTS_QUERY);
          setReceipts(data?.receipts ?? []);
          setError(null);
      } catch (e) {
          setError(String(e));
      }
  };

  useEffect(() => {
      loadReceipts();
  }, []);
  return (
  
    <div>
  <h1> test {sessionId}</h1>
    
    <EndSessionButton sessionId = {sessionIdString}></EndSessionButton>
    </div>



  )






}