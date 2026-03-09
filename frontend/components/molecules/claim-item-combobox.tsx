"use client";

import { useMemo, useState } from "react";
import Fuse from "fuse.js";
import type { ReceiptItem } from "@/types/receipt";
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/components/molecules/combobox";

type ClaimItemComboboxProps = {
    items: ReceiptItem[];
    onClaim: (itemId: string) => Promise<void> | void;
    disabled?: boolean;
};

export function ClaimItemCombobox({ items, onClaim, disabled }: ClaimItemComboboxProps) {
    const [inputValue, setInputValue] = useState("");
    const [claiming, setClaiming] = useState(false);

    const filteredItems = useMemo(() => {
        const query = inputValue.trim();
        if (!query) return items;
        const fuse = new Fuse(items, { keys: ["food"], threshold: 0.7 });
        return fuse.search(query).map((r) => r.item);
    }, [items, inputValue]);

    const handleSelect = async (item: ReceiptItem | null) => {
        if (!item) return;
        setClaiming(true);
        try {
            await onClaim(item.id);
            setInputValue("");
        } finally {
            setClaiming(false);
        }
    };

    return (
        <Combobox
            items={items}
            filteredItems={filteredItems}
            value={null}
            onValueChange={handleSelect}
            inputValue={inputValue}
            onInputValueChange={(value) => setInputValue(value ?? "")}
            itemToStringLabel={(item: ReceiptItem) => item.food}
            itemToStringValue={(item: ReceiptItem) => item.id}
            autoHighlight
            disabled={disabled || claiming}
            open={inputValue.trim().length > 0}
        >
            <ComboboxInput
                placeholder="Type to claim item..."
                showTrigger={false}
                showClear={false}
            />
            <ComboboxContent>
                <ComboboxEmpty>No items match.</ComboboxEmpty>
                <ComboboxList>
                    {(item) =>
                        item ? (
                            <ComboboxItem key={item.id} value={item}>
                                {item.food} <span className="text-muted-foreground">${item.cost}</span>
                            </ComboboxItem>
                        ) : null
                    }
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
}
