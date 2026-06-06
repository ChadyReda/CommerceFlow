"use client";

import Link from "next/link";
import { Package, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Order } from "../types";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
  confirmed: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  processing: "bg-indigo-100 text-indigo-800 hover:bg-indigo-100",
  shipped: "bg-purple-100 text-purple-800 hover:bg-purple-100",
  delivered: "bg-green-100 text-green-800 hover:bg-green-100",
  cancelled: "bg-red-100 text-red-800 hover:bg-red-100",
  refunded: "bg-gray-100 text-gray-800 hover:bg-gray-100",
};

interface OrderListProps {
  orders: Order[];
}

export function OrderList({ orders }: OrderListProps) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Package className="mb-4 size-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">No orders yet</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          When you place an order, it will appear here.
        </p>
        <Button asChild className="mt-6">
          <Link href="/shop/products">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <Link
          key={o.id}
          href={`/orders/${o.id}`}
          className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
        >
          <div className="flex items-center gap-4">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
              <Package className="size-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">{o.orderNumber}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(o.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}{" "}
                &middot; ${Number(o.total).toFixed(2)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge className={STATUS_STYLES[o.status] ?? ""}>
              {o.status.charAt(0).toUpperCase() + o.status.slice(1)}
            </Badge>
            <ChevronRight className="size-4 text-muted-foreground" />
          </div>
        </Link>
      ))}
    </div>
  );
}
