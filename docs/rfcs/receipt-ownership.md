# RFC: Receipt Ownership and Frontend Functionality Separation
# Objective

Separate adding receipt items and any receipt-specific operations to individual receipt pages that act as sessions for users to join.

# Backend Changes

- Added new calculation logic to automatically update receipt total value when new receipt items are added. 
- Tips and Tax are left as default values of 0 instead of manual input by user during creation.

# Frontend Updates (Next.js & GraphQL)

- Moved all receipts item related functionalities to individual session pages, which corresponds to one specific receipt. 
- URL paths now uses receipt IDs as their pathing as well to reflect this change. 
- End session button now also takes user back to the homepage and deletes receipt from database.

# Next Steps
Proceeding into receipt-specific operations, next steps would be to allow users to claim individual items and lock it down. Concerns here are race conditions surrounding claims that must be addressed to prevent overlapping claims or incorrect claimant.