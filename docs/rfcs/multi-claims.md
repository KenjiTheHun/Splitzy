# RFC: Multi-User Item Claiming
# Objective

To allow multiple users to claim the same food item. All users can see the claimers per item, and an item's cost is evenly divided among all claimers.

# Backend Changes

ReceiptService is no longer concerned about items being "already claimed". Schema modified to hold a list of claimers per item.

# Frontend Updates (Next.js & GraphQL)

UI changes for claim/unclaim buttons. Frontend also computes fractional item costs depending on amount of claimers.

# Next Steps
Group leader (creator of the receipt session) should have more power (ability to edit tax/tip, etc.).