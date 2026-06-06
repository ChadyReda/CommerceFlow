"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle, Package, Truck, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShipmentTracking } from "./shipment-tracking";
import type { OrderWithItems } from "../types";

const ORDER_STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-indigo-100 text-indigo-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  refunded: "bg-gray-100 text-gray-800",
};

const ORDER_STEPS = [
  { key: "pending", label: "Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

const STEP_ORDER = ["pending", "confirmed", "processing", "shipped", "delivered"];

interface OrderDetailProps {
  order: OrderWithItems;
}

export function OrderDetail({ order }: OrderDetailProps) {
  const searchParams = useSearchParams();
  const justPlaced = searchParams.get("success") === "true";

  const addr = order.shippingAddress as Record<string, string> | null;

  const currentStepIndex = STEP_ORDER.indexOf(order.status);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/orders">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              {order.orderNumber}
            </h1>
            <Badge className={ORDER_STATUS_STYLES[order.status] ?? ""}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

      {justPlaced ? (
        <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-green-800">
          <CheckCircle className="size-5 shrink-0" />
          <p className="text-sm font-medium">
            Order placed successfully! You&apos;ll pay $
            {Number(order.total).toFixed(2)} when your order is delivered.
          </p>
        </div>
      ) : null}

      {order.status !== "cancelled" && order.status !== "refunded" ? (
        <div className="rounded-lg border p-4">
          <div className="flex items-center justify-between">
            {ORDER_STEPS.map((step, i) => (
              <div key={step.key} className="flex flex-col items-center gap-1">
                <div
                  className={`flex size-8 items-center justify-center rounded-full ${
                    i <= currentStepIndex
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i <= currentStepIndex ? (
                    <CheckCircle className="size-4" />
                  ) : (
                    <Package className="size-4" />
                  )}
                </div>
                <span
                  className={`text-xs ${
                    i <= currentStepIndex
                      ? "font-medium text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border p-4">
          <h2 className="mb-3 font-semibold">Items</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="text-center">Qty</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="text-sm">
                    {item.productName}
                  </TableCell>
                  <TableCell className="text-center text-sm">
                    {item.quantity}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    ${Number(item.productPrice).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    ${Number(item.total).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-4 space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>${Number(order.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span>${Number(order.shippingCost).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax</span>
              <span>${Number(order.tax).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>${Number(order.total).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border p-4">
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <Truck className="size-4" />
              Shipping Address
            </h2>
            {addr ? (
              <div className="space-y-1 text-sm">
                <p>{addr.fullName}</p>
                <p>{addr.street}</p>
                <p>
                  {addr.city}, {addr.state} {addr.zip}
                </p>
                <p>{addr.country}</p>
                {addr.phone ? <p>{addr.phone}</p> : null}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No address on file</p>
            )}
          </div>

          <div className="rounded-lg border p-4">
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <CreditCard className="size-4" />
              Payment
            </h2>
            <div className="flex items-center justify-between text-sm">
              <span>Cash on Delivery</span>
              <Badge
                variant={
                  order.payment?.status === "collected"
                    ? "default"
                    : "secondary"
                }
              >
                {order.payment?.status === "collected"
                  ? "Paid"
                  : "Pending"}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {order.shipments.length > 0 ? (
        <div className="space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Truck className="size-5" />
            Shipments
          </h2>
          {order.shipments.map((s) => (
            <ShipmentTracking key={s.id} shipment={s} orderStatus={order.status} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
