export interface InventoryItemRow {
  id: string;
  productId: string;
  quantity: number;
  lowStockThreshold: number;
}

export interface InventoryItemWithProduct extends InventoryItemRow {
  productName: string;
  productSlug: string;
  productPrice: string;
  productStatus: string;
}

export interface InventoryTransactionRow {
  id: string;
  itemId: string;
  type: "adjustment" | "restock" | "sale" | "return" | "transfer";
  quantity: number;
  note: string | null;
  createdAt: Date;
}

export interface TransactionWithUser extends InventoryTransactionRow {
  createdByName: string | null;
}
