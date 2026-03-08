export type GroupMember = {
  id: string;
  name: string;
};

export type ReceiptItem = {
  id: string;
  food: string;
  cost: number;
  receiptId: string;
  claimedBy?: GroupMember | null;
};

export type Receipt = {
  id: string;
  name: string;
  total: number;
  tax: number;
  tip: number;
  groupLeader?: GroupMember | null;
  groupMembers?: GroupMember[];
  items: ReceiptItem[];
};
