export const RECEIPTS_QUERY = `
  query {
    receipts {
      id
      name
      total
      tax
      tip
      groupLeader {
        id
        name
      }
      groupMembers {
        id
        name
      }
      items {
        id
        food
        cost
        receiptId
        claimedBy {
          id
          name
        }
      }
    }
  }
`;

export const RECEIPT_QUERY = `
  query GetReceipt($id: ID!) {
    receipt(id: $id) {
      id
      name
      total
      tax
      tip
      groupLeader {
        id
        name
      }
      groupMembers {
        id
        name
      }
      items {
        id
        food
        cost
        receiptId
        claimedBy {
          id
          name
        }
      }
    }
  }
`;

export const ADD_RECEIPT = `
  mutation AddReceipt($input: AddReceiptInput!) {
    addReceipt(input: $input) {
      id
      name
      total
      tax
      tip
      groupLeader { id name }
      items { id food cost receiptId }
    }
  }
`;

export const DELETE_RECEIPT = `
  mutation DeleteReceipt($id: ID!) {
    deleteReceipt(id: $id)
  }
`;

export const ADD_RECEIPT_ITEM = `
  mutation AddReceiptItem($input: AddReceiptItemInput!) {
    addReceiptItem(input: $input) {
      id
      food
      cost
      receiptId
    }
  }
`;

export const UPDATE_RECEIPT_ITEM = `
  mutation UpdateReceiptItem($id: ID!, $input: UpdateReceiptItemInput!) {
    updateReceiptItem(id: $id, input: $input) {
      id
      food
      cost
      receiptId
    }
  }
`;

export const DELETE_RECEIPT_ITEM = `
  mutation DeleteReceiptItem($id: ID!) {
    deleteReceiptItem(id: $id)
  }
`;

export const JOIN_SESSION = `
  mutation JoinSession($receiptId: ID!, $name: String!, $isVegan: Boolean!, $isVegetarian: Boolean!) {
    joinSession(receiptId: $receiptId, name: $name, isVegan: $isVegan, isVegetarian: $isVegetarian) {
      id
      name
      isVegan
      isVegetarian
    }
  }
`;

export const CLAIM_RECEIPT_ITEM = `
  mutation ClaimReceiptItem($receiptItemId: ID!, $memberId: ID!) {
    claimReceiptItem(receiptItemId: $receiptItemId, memberId: $memberId) {
      id
      claimedBy {
        id
        name
      }
    }
  }
`;

export const UNCLAIM_RECEIPT_ITEM = `
  mutation UnclaimReceiptItem($receiptItemId: ID!, $memberId: ID!) {
    unclaimReceiptItem(receiptItemId: $receiptItemId, memberId: $memberId) {
      id
      claimedBy {
        id
        name
      }
    }
  }
`;

// export const END_SESSION = `
//   mutation EndSession($sessionId: ID!){
//     endSession(receiptId: $receiptId)
//   }
// `