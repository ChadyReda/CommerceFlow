import { requirePermission, can } from "@/features/permissions/lib/guard";
import {
  listInventoryItems,
  getInventoryTransactions,
} from "@/features/inventory/data";
import { listProducts } from "@/features/products/data";
import { InventoryClient } from "@/features/inventory/components/inventory-client";
import { Package } from "lucide-react";

export default async function InventoryPage() {
  await requirePermission("product:read");
  const [canUpdate, items, allProducts] = await Promise.all([
    can("product:update"),
    listInventoryItems(),
    listProducts(),
  ]);

  const txnMap: Record<string, Awaited<ReturnType<typeof getInventoryTransactions>>> = {};
  for (const item of items) {
    txnMap[item.id] = await getInventoryTransactions(item.id);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Package className="size-5 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Inventory
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Track stock levels, adjust quantities, and view transaction history
            for every product.
          </p>
        </div>
      </div>

      <InventoryClient
        items={items}
        transactionsByItem={txnMap}
        canUpdate={canUpdate}
        productOptions={allProducts.map((p) => ({
          id: p.id,
          name: p.name,
        }))}
      />
    </div>
  );
}
