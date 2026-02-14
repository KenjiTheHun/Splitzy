# 1\. Architecture Overview

<img width="1236" height="512" alt="image" src="https://github.com/user-attachments/assets/56aa963d-79b8-448d-abba-4c5288abd925" />

# 2\. State Model

Receipt

* Changes first at upload and the Group owner is the one changing by interacting with the UI  
* The receipt is first created at the UI then it goes through the backend to the database, who owns this state. Resolves/deleted by the database after a certain time period or after everything in the receipt has been resolved 

Receipt items

* Created by the Group Leader through interactions with the UI before a session is created   
* Users in the session can claim the item. This is updated to the redis queue which is then updated to the other users in the session. It’s also updated in the backend when someone claims the item and that is where the state becomes owned. 

# 3\. Data Model (Schema)

Create schemas for the data models (ex: id, sessions, items, etc)  
Considerations: What conditions must never happen in your system?

GroupMember

* GroupMemberID  
* ReceiptID (FK)  
* Cost  
* Name (Unique within same group, Boolean)  
* isVegan (Boolean)  
* isVegetarian (Boolean)

Receipt

* ReceiptID  
* Name  
* Time Created (Date)  
* GroupLeader (GroupMemberID FK)  
* Total: FLOATER  
* Tax: FLOATER  
* Tip: FLOATER

ReceiptItem

* ReceiptItemID  
* ReceiptID (FK)  
* Food  
* Cost

Claims

* ClaimID  
* GroupMemberID (FK)  
* ReceiptItemID (FK)

# 4\. API Design

Consider the following actions and explain which API format should be used and why:

- Simple actions such as uploading a receipt  
  - REST, simple single item that is way easier to setup than using a graphql api  
- Fetch group, bill, user, and other nested data  
  - Graphql will ensure that we don’t over fetch or underfetch data and makes it easier in this case where there is a variety of data that needs to be fetched  
- Realtime updates  
  - Web socket, its bidirectional connection that allows for faster data transfer

# 5\. Failure Scenarios

1. Slow network  
* When there is any slow network, requests that update the ui need to make sure that the ui doesn’t become blocked, and this can be achieved through UI streaming  
  1. Pessimistic UI  
2. Stale response  
* Multiple requests by different users modifying the same receipt will result in a race condition. Once the race condition is resolved, the UIs should update  
3. Rapid clicking of actions (ie. claiming an item)  
* Rapid modifications to a receipt can cause overwhelming requests, which can arrive out of order  
  1. Pessimistic: additional action is blocked until original action is approved
