# RFC: Claim Item Combobox

# Objective

Add a searchable combobox so users can quickly claim unclaimed receipt items by typing. Replaces manual row-by-row claiming with fuzzy search over item names.

# Frontend Updates (Next.js)

## New Components

- **ClaimItemCombobox** — Combobox that filters unclaimed items via Fuse.js fuzzy search. User types to narrow options, selects to claim. Shows food + cost per item.
- **Combobox** — Reusable Base UI combobox primitive with InputGroup, list, and empty state.
- **InputGroup, Input, Button, Textarea** — Shared UI primitives used by combobox.

## Integration

- `ReceiptItemsSection` renders `ClaimItemCombobox` when the user is logged in and there are unclaimed items.
- Combobox appears above the receipt items list; opens on input focus when user types.

## Dependencies

- `@base-ui/react` — headless combobox
- `fuse.js` — fuzzy search over item names
- `radix-ui` — UI primitives

# Next Steps

- When we support multiple users claiming the same item, we should show ALL items (not just unclaimed)
- I think a toast UI would help communicate to users that their claim request went through
