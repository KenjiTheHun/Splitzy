"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import EndSessionButton from "@/components/molecules/end-session-button";
import { Client } from "@stomp/stompjs";
import { graphql } from "@/lib/graphql";
import { RECEIPTS_QUERY } from "@/lib/constants";
import type { Receipt } from "@/types/receipt";

export default function Session() {
  const params = useParams();
  const sessionId = params?.sessionId;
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
      <h1> test {sessionIdString}</h1>
      <EndSessionButton sessionId = {sessionIdString}></EndSessionButton>
    </div>
  )
}