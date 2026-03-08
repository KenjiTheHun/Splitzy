export const RECEIPTS_QUERY = `
  query {
    receipts {
      id
      name
      total
      tax
      tip
      groupMembers {
        id
        name
      }
      items {
        id
        food
        cost
        receiptId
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
      leaderName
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

// export const END_SESSION = `
//   mutation EndSession($sessionId: ID!){
//     endSession(receiptId: $receiptId)
//   }
// `