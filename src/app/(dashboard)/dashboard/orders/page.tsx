import { requirePermission } from "@/features/permissions/lib/guard";
import { listAllOrdersWithDetails } from "@/features/commerce/data";
import { AdminOrderList } from "@/features/commerce/components/admin-order-list";

export default async function AdminOrdersPage() {
  await requirePermission("product:read");
  const orders = await listAllOrdersWithDetails();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">
          Manage customer orders and update their status.
        </p>
      </div>
      <AdminOrderList orders={orders} />
    </div>
  );
}
