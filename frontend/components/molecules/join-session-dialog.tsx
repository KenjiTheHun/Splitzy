"use client";

import { useState } from "react";
import { graphql } from "@/lib/graphql";
import { JOIN_SESSION } from "@/lib/constants";
import { Button } from "@/components/atoms/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/atoms/dialog";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";

type JoinSessionDialogProps = {
  receiptId: string;
  open: boolean;
  onJoined: (member: { id: string; name: string }) => void;
  onClose?: () => void;
};

type JoinSessionResponse = {
  joinSession: {
    id: string;
    name: string;
  };
};

export function JoinSessionDialog({ receiptId, open, onJoined, onClose }: JoinSessionDialogProps) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleJoin = async () => {
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = (await graphql(JOIN_SESSION, {
        receiptId,
        name: name.trim(),
      })) as JoinSessionResponse;

      if (result?.joinSession) {
        localStorage.setItem(`member_${receiptId}`, JSON.stringify(result.joinSession));
        onJoined(result.joinSession);
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen && onClose) onClose(); }}>
      <DialogContent onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Join Receipt Session</DialogTitle>
          <DialogDescription>
            Enter your name to join this receipt session.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleJoin();
              }}
            />
          </div>
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>
        <DialogFooter>
          <Button onClick={handleJoin} disabled={loading}>
            {loading ? "Joining..." : "Join"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
