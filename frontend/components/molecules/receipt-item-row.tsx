"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import ClaimReceiptItemButton from "@/components/molecules/claim-receipt-item-button";
import type { ReceiptItem } from "@/types/receipt";

type ReceiptItemRowProps = {
  item: ReceiptItem;
  onUpdate: (input: { id: string; food?: string; cost?: number }) => Promise<void> | void;
  onDelete: (id: string) => void;
  onClaim: (itemId: string) => Promise<void> | void;
  onUnclaim: (itemId: string) => Promise<void> | void;
  currentMemberId: string | null;
  isCreator: boolean;
};

export function ReceiptItemRow({
  item,
  onUpdate,
  onDelete,
  onClaim,
  onUnclaim,
  currentMemberId,
  isCreator,
}: ReceiptItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editFood, setEditFood] = useState(item.food);
  const [editCost, setEditCost] = useState(String(item.cost ?? ""));
  const [saving, setSaving] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [unclaiming, setUnclaiming] = useState(false);

  const startEdit = () => {
    setIsEditing(true);
    setEditFood(item.food);
    setEditCost(String(item.cost ?? ""));
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditFood(item.food);
    setEditCost(String(item.cost ?? ""));
  };

  const save = async () => {
    if (!editFood && editCost === "") return;
    const parsedCost = editCost === "" ? undefined : parseFloat(editCost);
    if (parsedCost !== undefined && Number.isNaN(parsedCost)) return;

    setSaving(true);
    try {
      await onUpdate({
        id: item.id,
        food: editFood || undefined,
        cost: parsedCost,
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const claim = async () => {
    if (!currentMemberId) {
      return;
    }
    setClaiming(true);
    try {
      await onClaim(item.id);
    } finally {
      setClaiming(false);
    }
  };

  const unclaim = async () => {
    if (!currentMemberId) {
      return;
    }
    setUnclaiming(true);
    try {
      await onUnclaim(item.id);
    } finally {
      setUnclaiming(false);
    }
  };

  const claimedByCurrentMember =
    item.claimedBy.length > 0 && !!currentMemberId && item.claimedBy.some((c) => String(c.id) === currentMemberId);

  if (isEditing) {
    return (
      <li className="flex gap-2 items-center flex-wrap rounded-xl border-2 border-mochi-taro/40 bg-mochi-taro/10 p-3">
        <Input
          value={editFood}
          onChange={(e) => setEditFood(e.target.value)}
          placeholder="Food"
          className="max-w-[180px]"
        />
        <Input
          type="number"
          step="0.01"
          value={editCost}
          onChange={(e) => setEditCost(e.target.value)}
          placeholder="Cost"
          className="max-w-[120px]"
        />
        <Button type="button" size="sm" onClick={save} disabled={saving}>
          Save
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={cancelEdit}>
          Cancel
        </Button>
      </li>
    );
  }

  return (
		<li className="flex gap-2 items-center flex-wrap rounded-xl border-2 border-mochi-taro/40 bg-white/60 p-3 transition-colors hover:bg-mochi-taro/10">
			<span className="flex-1 min-w-[100px] font-semibold">
				{item.food}{" "}
				<span className="text-muted-foreground font-normal text-sm">
					${item.cost}
				</span>
				{item.claimedBy.length > 0 && (
					<span className="ml-2 text-xs text-mochi-taro font-semibold">
						Claimed by {item.claimedBy.map((c) => c.name).join(", ")}
					</span>
				)}
			</span>
			{/* When claiming/unclaiming, keep showing the right loading label even if data has already updated (e.g. WebSocket) */}
			{unclaiming ? (
				<Button type="button" variant="outline" size="sm" disabled>
					Unclaiming...
				</Button>
			) : claiming ? (
				<Button type="button" variant="outline" size="sm" disabled>
					Claiming...
				</Button>
			) : !claimedByCurrentMember ? (
				<ClaimReceiptItemButton
					onClaim={claim}
					disabled={!currentMemberId}
					claiming={claiming}
				/>
			) : (
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={() => {
						void unclaim();
					}}
				>
					Unclaim
				</Button>
			)}
			{isCreator && (
				<>
					<Button type="button" variant="outline" size="sm" onClick={startEdit}>
						Edit
					</Button>
					<Button
						type="button"
						variant="destructive"
						size="sm"
						onClick={() => onDelete(item.id)}
					>
						Delete
					</Button>
				</>
			)}
		</li>
	);
}
