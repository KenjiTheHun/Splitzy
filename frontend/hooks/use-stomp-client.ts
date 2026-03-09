import { useEffect, useRef } from "react";
import { Client } from "@stomp/stompjs";

type Subscription = {
  topic: string;
  callback: (body: string) => void;
};

export function useStompClient(subscriptions: Subscription[]) {
  const subsRef = useRef(subscriptions);
  subsRef.current = subscriptions;

  useEffect(() => {
    const client = new Client({
      brokerURL: "ws://localhost:8080/ws",
      debug: (str) => console.log(str),
      onConnect: () => {
        console.log("Connected!");
        for (const sub of subsRef.current) {
          const topic = sub.topic;
          client.subscribe(topic, (msg) => {
            const current = subsRef.current.find((s) => s.topic === topic);
            if (current) current.callback(msg.body);
          });
        }
      },
    });
    client.activate();
    return () => {
      if (client.active) {
        client.deactivate();
      }
    };
  }, []);
}
