"use client";

import { graphql } from "@/lib/graphql";
import { useEffect, useState } from "react";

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

const RECEIPTS_QUERY = `
  query {
    receipts {
      id
      name
      total
      tax
      tip
      items {
        id
        food
        cost
        receiptId
      }
    }
  }
`;

const ADD_RECEIPT = `
  mutation AddReceipt($input: AddReceiptInput!) {
    addReceipt(input: $input) {
      id
      name
      total
      tax
      tip
      items { id food cost receiptId }
    }
  }
`;

const DELETE_RECEIPT = `
  mutation DeleteReceipt($id: ID!) {
    deleteReceipt(id: $id)
  }
`;

const ADD_RECEIPT_ITEM = `
  mutation AddReceiptItem($input: AddReceiptItemInput!) {
    addReceiptItem(input: $input) {
      id
      food
      cost
      receiptId
    }
  }
`;

const UPDATE_RECEIPT_ITEM = `
  mutation UpdateReceiptItem($id: ID!, $input: UpdateReceiptItemInput!) {
    updateReceiptItem(id: $id, input: $input) {
      id
      food
      cost
      receiptId
    }
  }
`;

const DELETE_RECEIPT_ITEM = `
  mutation DeleteReceiptItem($id: ID!) {
    deleteReceiptItem(id: $id)
  }
`;

export default function Home() {
    const [receipts, setReceipts] = useState<Receipt[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [newName, setNewName] = useState("");
    const [newTotal, setNewTotal] = useState("");
    const [newTax, setNewTax] = useState("");
    const [newTip, setNewTip] = useState("");

    const [newItemFood, setNewItemFood] = useState("");
    const [newItemCost, setNewItemCost] = useState("");
    const [editingItemId, setEditingItemId] = useState<string | null>(null);
    const [editFood, setEditFood] = useState("");
    const [editCost, setEditCost] = useState("");

    const loadReceipts = async () => {
        try {
            const data = await graphql<{ receipts: Receipt[] }>(RECEIPTS_QUERY);
            setReceipts(data?.receipts ?? []);
            setError(null);
        } catch (e) {
            setError(String(e));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReceipts();
    }, []);

    const selectedReceipt = receipts.find((r) => r.id === selectedId);

    const handleAddReceipt = async (e: React.FormEvent) => {
        e.preventDefault();
        const total = parseFloat(newTotal);
        const tax = parseFloat(newTax);
        const tip = parseFloat(newTip);
        if (!newName || isNaN(total) || isNaN(tax) || isNaN(tip)) return;
        try {
            const data = await graphql<{ addReceipt: Receipt }>(ADD_RECEIPT, {
                input: { name: newName, total, tax, tip },
            });
            setReceipts((prev) => [...prev, data.addReceipt]);
            setSelectedId(data.addReceipt.id);
            setNewName("");
            setNewTotal("");
            setNewTax("");
            setNewTip("");
        } catch (e) {
            setError(String(e));
        }
    };

    const handleDeleteReceipt = async (id: string) => {
        try {
            await graphql(DELETE_RECEIPT, { id });
            setReceipts((prev) => prev.filter((r) => r.id !== id));
            if (selectedId === id) setSelectedId(null);
        } catch (e) {
            setError(String(e));
        }
    };

    const handleAddItem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedId || !newItemFood || !newItemCost) return;
        const cost = parseFloat(newItemCost);
        if (isNaN(cost)) return;
        try {
            const data = await graphql<{ addReceiptItem: ReceiptItem }>(ADD_RECEIPT_ITEM, {
                input: { receiptId: selectedId, food: newItemFood, cost },
            });
            setReceipts((prev) =>
                prev.map((r) =>
                    r.id === selectedId
                        ? { ...r, items: [...r.items, data.addReceiptItem] }
                        : r
                )
            );
            setNewItemFood("");
            setNewItemCost("");
        } catch (e) {
            setError(String(e));
        }
    };

    const handleUpdateItem = async (id: string) => {
        if (!editFood && editCost === "") return;
        const cost = editCost === "" ? undefined : parseFloat(editCost);
        if (cost !== undefined && isNaN(cost)) return;
        try {
            const data = await graphql<{ updateReceiptItem: ReceiptItem }>(UPDATE_RECEIPT_ITEM, {
                id,
                input: { food: editFood || undefined, cost },
            });
            if (data.updateReceiptItem) {
                setReceipts((prev) =>
                    prev.map((r) => ({
                        ...r,
                        items: r.items.map((i) =>
                            i.id === id ? data.updateReceiptItem! : i
                        ),
                    }))
                );
            }
            setEditingItemId(null);
        } catch (e) {
            setError(String(e));
        }
    };

    const handleDeleteItem = async (id: string) => {
        try {
            await graphql(DELETE_RECEIPT_ITEM, { id });
            setReceipts((prev) =>
                prev.map((r) => ({
                    ...r,
                    items: r.items.filter((i) => i.id !== id),
                }))
            );
            if (editingItemId === id) setEditingItemId(null);
        } catch (e) {
            setError(String(e));
        }
    };

    const startEdit = (item: ReceiptItem) => {
        setEditingItemId(item.id);
        setEditFood(item.food);
        setEditCost(String(item.cost ?? ""));
    };

    if (loading) return <div className="w-full max-w-2xl mx-auto p-6">Loading...</div>;
    if (error) return <div className="w-full max-w-2xl mx-auto p-6">Error: {error}</div>;

    return (
        <div className="w-full max-w-2xl mx-auto p-6">
            <h1 className="mb-8">Receipts</h1>

            <section className="mb-10">
                <h2 className="mb-4">Create Receipt</h2>
                <form onSubmit={handleAddReceipt} className="flex flex-wrap gap-3">
                    <input
                        placeholder="Name"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="border p-2"
                    />
                    <input
                        type="number"
                        step="0.01"
                        placeholder="Total"
                        value={newTotal}
                        onChange={(e) => setNewTotal(e.target.value)}
                        className="border p-2"
                    />
                    <input
                        type="number"
                        step="0.01"
                        placeholder="Tax"
                        value={newTax}
                        onChange={(e) => setNewTax(e.target.value)}
                        className="border p-2"
                    />
                    <input
                        type="number"
                        step="0.01"
                        placeholder="Tip"
                        value={newTip}
                        onChange={(e) => setNewTip(e.target.value)}
                        className="border p-2"
                    />
                    <button type="submit" className="border px-4 py-2">Add Receipt</button>
                </form>
            </section>

            <section className="mb-10">
                <h2 className="mb-4">Receipt List</h2>
                <p className="mb-3 text-sm text-muted-foreground">Click &quot;Edit items&quot; to add or edit line items for a receipt.</p>
                <ul className="space-y-2">
                    {receipts.map((r) => (
                        <li key={r.id} className="flex gap-2 items-center">
                            <span>{r.name} (total: {r.total}, tax: {r.tax}, tip: {r.tip})</span>
                            <button onClick={() => setSelectedId(r.id)} className="border px-2 py-1 text-sm">Edit items</button>
                            <button onClick={() => handleDeleteReceipt(r.id)} className="border px-2 py-1 text-sm">Delete</button>
                        </li>
                    ))}
                </ul>
            </section>

            {selectedReceipt && (
                <section>
                    <h2 className="mb-4">Items for &quot;{selectedReceipt.name}&quot;</h2>
                    <p className="mb-3 text-sm text-muted-foreground">Add line items (food + cost) or edit/remove existing ones.</p>
                    <form onSubmit={handleAddItem} className="flex gap-3 mb-4">
                        <input
                            placeholder="Food"
                            value={newItemFood}
                            onChange={(e) => setNewItemFood(e.target.value)}
                            className="border p-2"
                        />
                        <input
                            type="number"
                            step="0.01"
                            placeholder="Cost"
                            value={newItemCost}
                            onChange={(e) => setNewItemCost(e.target.value)}
                            className="border p-2"
                        />
                        <button type="submit" className="border px-4 py-2">Add Item</button>
                    </form>
                    <ul className="space-y-2">
                        {selectedReceipt.items.map((item) => (
                            <li key={item.id} className="flex gap-2 items-center">
                                {editingItemId === item.id ? (
                                    <>
                                        <input
                                            value={editFood}
                                            onChange={(e) => setEditFood(e.target.value)}
                                            placeholder="Food"
                                            className="border p-2"
                                        />
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={editCost}
                                            onChange={(e) => setEditCost(e.target.value)}
                                            placeholder="Cost"
                                            className="border p-2"
                                        />
                                        <button onClick={() => handleUpdateItem(item.id)} className="border px-2 py-1 text-sm">Save</button>
                                        <button onClick={() => setEditingItemId(null)} className="border px-2 py-1 text-sm">Cancel</button>
                                    </>
                                ) : (
                                    <>
                                        <span>{item.food} - ${item.cost}</span>
                                        <button onClick={() => startEdit(item)} className="border px-2 py-1 text-sm">Edit</button>
                                        <button onClick={() => handleDeleteItem(item.id)} className="border px-2 py-1 text-sm">Delete</button>
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
