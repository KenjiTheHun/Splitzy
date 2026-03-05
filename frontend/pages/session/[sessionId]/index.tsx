'use client'
import { useEffect } from "react";
import { useRouter } from "next/router";
import EndSessionButton from "@/components/molecules/end-session-button";
import { Client } from '@stomp/stompjs';

export default function Session(){


  const router = useRouter();
  
  // 1. Destructure the ID exactly as you named the file bracket: [sessionId]
  const { sessionId } = router.query;
  const sessionIdString = Array.isArray(sessionId) ? sessionId[0] : sessionId ?? "";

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
  return (
  
    <div>
  <h1> test {sessionId}</h1>
    <EndSessionButton sessionId = {sessionIdString}></EndSessionButton>
    </div>



  )






}