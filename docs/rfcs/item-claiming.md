# RFC: Item Claiming
# Objective

To allow users to concurrently join a receipt and claim various food items.

# Backend Changes

Some preliminary changes involved creating unique users per instance. This allows for separate users to claim different items.

Updated Schema mapping GraphQL mutations to store claims. ReceiptService now validates and creates claims. Updates to claims are broadcast through the WebSocket. 

# Frontend Updates (Next.js & GraphQL)

Added Group Members list to the receipt session UI to clearly show participating concurrent users. Added components to allow for claiming of individual food items.

# Next Steps
Multiple users can claim one item (and split the cost evenly). Total and per-person costs (including tax+tip) need to be shown too.