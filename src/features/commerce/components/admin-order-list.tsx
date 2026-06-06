"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatus, markPaymentCollected } from "../actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Order = NonNullable<Awaited<ReturnType<typeof import("../data").listAllOrdersWithDetails>>>[number];

const STATUS_ORDER: Record<string, number> = {
  pending: 0,
  confirmed: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
  cancelled: 5,
  refunded: 6,
};

const STATUS_STEPS = ["confirmed", "processing", "shipped", "delivered"] as const;

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-indigo-100 text-indigo-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  refunded: "bg-gray-100 text-gray-800",
};

function nextStatus(current: string): string | null {
  if (current === "pending") return "confirmed";
  const idx = STATUS_STEPS.indexOf(current as typeof STATUS_STEPS[number]);
  if (idx >= 0 && idx < STATUS_STEPS.length - 1) return STATUS_STEPS[idx + 1];
  return null;
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[status] ?? "bg-gray-100 text-gray-800"}`}
    >
      {status}
    </span>
  );
}

function AdminOrderRow({
  order,
  onStatusChange,
  onMarkPaid,
  updating,
}: {
  order: Order;
  onStatusChange: (id: string, status: string) => void;
  onMarkPaid: (id: string) => void;
  updating: boolean;
}) {


  return (
    <details className="group rounded-lg border">
      <summary className="flex cursor-pointer items-center gap-4 p-4 hover:bg-muted/50 [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span className="text-sm font-medium text-muted-foreground">
            #{order.orderNumber}
          </span>
          <span className="truncate text-sm font-medium">
            {order.user?.name ?? order.user?.email ?? "Unknown"}
          </span>
          <StatusBadge status={order.status} />
          <span className="text-sm text-muted-foreground">
            {new Date(order.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">
            ${Number(order.total).toFixed(2)}
          </span>
          <svg
            className="size-4 text-muted-foreground transition-transform group-open:rotate-90"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </summary>

      <div className="border-t p-4 space-y-4">
        {/* Items */}
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
            Items
          </h4>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-1 font-medium">Product</th>
                <th className="pb-1 font-medium">Qty</th>
                <th className="pb-1 font-medium text-right">Price</th>
                <th className="pb-1 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody>
                {order.items.map((item) => (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="py-1.5">
                    <div>{item.productName}</div>
                    {item.options && Object.keys(item.options as Record<string, string>).length > 0 ? (
                      <div className="mt-0.5 flex flex-wrap gap-1.5">
                        {Object.entries(item.options as Record<string, string>).map(([key, val]) => (
                          <span key={key} className="text-[10px] text-muted-foreground">
                            {key}: <span className="font-medium text-foreground">{val}</span>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </td>
                  <td className="py-1.5">{item.quantity}</td>
                  <td className="py-1.5 text-right">
                    ${Number(item.productPrice).toFixed(2)}
                  </td>
                  <td className="py-1.5 text-right">
                    ${Number(item.total).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="grid gap-2 text-sm sm:grid-cols-3">
          <div>
            <span className="text-muted-foreground">Subtotal: </span>
            <span>${Number(order.subtotal).toFixed(2)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Shipping: </span>
            <span>${Number(order.shippingCost).toFixed(2)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Tax: </span>
            <span>${Number(order.tax).toFixed(2)}</span>
          </div>
        </div>

        {/* Customer info */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h4 className="mb-1 text-xs font-semibold uppercase text-muted-foreground">
              Customer
            </h4>
            <div className="space-y-1 text-sm">
              <p>{order.user?.name ?? "—"}</p>
              <p className="text-muted-foreground">{order.user?.email ?? "—"}</p>
              {order.shippingAddress ? (
                <p className="text-muted-foreground">
                  {(order.shippingAddress as Record<string, string>).phone ?? "—"}
                </p>
              ) : null}
            </div>
          </div>
          {order.shippingAddress ? (
            <div>
              <h4 className="mb-1 text-xs font-semibold uppercase text-muted-foreground">
                Shipping Address
              </h4>
              <div className="space-y-0.5 text-sm">
                <p>{(order.shippingAddress as Record<string, string>).fullName}</p>
                <p>{(order.shippingAddress as Record<string, string>).street}</p>
                <p>
                  {(order.shippingAddress as Record<string, string>).city}
                  {(order.shippingAddress as Record<string, string>).state ? `, ${(order.shippingAddress as Record<string, string>).state}` : ""}{" "}
                  {(order.shippingAddress as Record<string, string>).zip ?? ""}
                </p>
                <p>{(order.shippingAddress as Record<string, string>).country}</p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 border-t pt-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Status:
            </span>
            <select
              value={order.status}
              onChange={(e) => onStatusChange(order.id, e.target.value)}
              className="rounded-md border px-2 py-1 text-sm"
            >
              {Object.keys(STATUS_COLORS).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {nextStatus(order.status) ? (
            <Button
              size="sm"
              variant="outline"
              disabled={updating}
              onClick={() =>
                onStatusChange(order.id, nextStatus(order.status)!)
              }
            >
              Advance to {nextStatus(order.status)}
            </Button>
          ) : null}

          {order.payment?.status === "pending" ? (
            <Button
              size="sm"
              variant="outline"
              disabled={updating}
              onClick={() => onMarkPaid(order.id)}
            >
              Mark COD as paid
            </Button>
          ) : (
            <Badge variant="secondary">
              {order.payment?.status ?? "no payment"}
            </Badge>
          )}
        </div>
      </div>
    </details>
  );
}

export function AdminOrderList({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [updating, startTransition] = useTransition();

  const sorted = [...orders].sort(
    (a, b) =>
      (STATUS_ORDER[a.status] ?? 99) - (STATUS_ORDER[b.status] ?? 99) ||
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const pending = sorted.filter((o) => o.status === "pending");
  const rest = sorted.filter((o) => o.status !== "pending");

  function handleStatusChange(orderId: string, status: string) {
    startTransition(async () => {
      await updateOrderStatus(orderId, status as Order["status"]);
      router.refresh();
    });
  }

  function handleMarkPaid(orderId: string) {
    startTransition(async () => {
      await markPaymentCollected(orderId);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {sorted.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No orders yet.
        </p>
      ) : (
        <>
          {pending.length > 0 ? (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
                Pending ({pending.length})
              </h2>
              <div className="space-y-2">
                {pending.map((o) => (
                  <AdminOrderRow
                    key={o.id}
                    order={o}
                    onStatusChange={handleStatusChange}
                    onMarkPaid={handleMarkPaid}
                    updating={updating}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {rest.length > 0 ? (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
                All Orders ({rest.length})
              </h2>
              <div className="space-y-2">
                {rest.map((o) => (
                  <AdminOrderRow
                    key={o.id}
                    order={o}
                    onStatusChange={handleStatusChange}
                    onMarkPaid={handleMarkPaid}
                    updating={updating}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
