'use client'
import { useEffect } from "react";
import { useRouter } from "next/router";
import EndSessionButton from "@/components/molecules/end-session-button";

export default function Session(){


  const router = useRouter();
  
  // 1. Destructure the ID exactly as you named the file bracket: [sessionId]
  const { sessionId } = router.query;

  // 2. Use a useEffect to run code once the ID is ready
  useEffect(() => {
    // Next.js Pages router has a split-second where the URL isn't ready yet.
    // This stops your code from running while sessionId is still undefined.
    if (!router.isReady) return; 

    // 3. Continue with it! You can now fetch your session data.
    console.log("Successfully landed on session:", sessionId);
    
    // Example: fetchSessionDetails(sessionId);

  }, [router.isReady, sessionId]);
  return (
  
    <div>
  <h1> JOVY IS JOVY {sessionId}</h1>
    <EndSessionButton sessionId={sessionId}></EndSessionButton>
    </div>



  )






}