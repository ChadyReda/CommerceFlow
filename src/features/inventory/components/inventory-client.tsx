"use client";

import { useState } from "react";
import { AdjustStockForm } from "./adjust-stock-form";
import { InventoryList } from "./inventory-list";
import { TransactionHistory } from "./transaction-history";
import type { InventoryItemWithProduct, TransactionWithUser } from "../types";

interface InventoryClientProps {
  items: InventoryItemWithProduct[];
  transactionsByItem: Record<string, TransactionWithUser[]>;
  canUpdate: boolean;
  productOptions: { id: string; name: string }[];
}

export function InventoryClient({
  items,
  transactionsByItem,
  canUpdate,
  productOptions,
}: InventoryClientProps) {
  const [viewingItem, setViewingItem] = useState<{
    itemId: string;
    productName: string;
  } | null>(null);

  return (
    <div className="space-y-4">
      {canUpdate ? (
        <AdjustStockForm products={productOptions} />
      ) : null}

      <InventoryList
        items={items}
        onViewTransactions={(itemId, productName) =>
          setViewingItem({ itemId, productName })
        }
      />

      {viewingItem ? (
        <TransactionHistory
          transactions={transactionsByItem[viewingItem.itemId] ?? []}
          productName={viewingItem.productName}
          onClose={() => setViewingItem(null)}
        />
      ) : null}
    </div>
  );
}
