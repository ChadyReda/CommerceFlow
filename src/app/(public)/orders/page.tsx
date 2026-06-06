import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { listOrders } from "@/features/commerce/data";
import { OrderList } from "@/features/commerce/components/order-list";
import { Package } from "lucide-react";

export default async function PublicOrdersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callback=/orders");

  const orders = await listOrders(session.user.id);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center gap-2">
        <Package className="size-5 text-muted-foreground" />
        <h1 className="text-2xl font-semibold tracking-tight">My Orders</h1>
      </div>
      <OrderList orders={orders} />
    </div>
  );
}
