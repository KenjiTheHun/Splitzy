# RFC: Live updates with websockets
# Objective

objective was to have live updates when everyone is in the session for updating, adding and deleting items

# Backend Changes

Added payload and destination and in our ReceiptService we are actually sending to the websocket on the frontend

# Frontend Updates (Next.js & GraphQL)

created logic for parsing the websocket information that we sent, made sure to know if we are deleting or updating. Then we are updating the receipt information based off the info received from websocket.


# Next Steps
need to have it update for claims as well and adding claims. Right now websocket information only updates for receiptitem updates but not for claim logic. 