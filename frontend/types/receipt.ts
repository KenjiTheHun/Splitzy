export type GroupMember = {
  id: string;
  name: string;
};

export type ReceiptItem = {
  id: string;
  food: string;
  cost: number;
  receiptId: string;
};

export type Receipt = {
  id: string;
  name: string;
  total: number;
  tax: number;
  tip: number;
  groupMembers?: GroupMember[];
  items: ReceiptItem[];
};
