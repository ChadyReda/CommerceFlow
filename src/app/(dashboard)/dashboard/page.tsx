import { requireAuth } from "@/features/permissions/lib/guard";
import { getDashboardMetrics } from "@/features/dashboard/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  PackageSearch,
  TrendingUp,
  TrendingDown,
  Clock,
  AlertTriangle,
} from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-indigo-100 text-indigo-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  refunded: "bg-gray-100 text-gray-800",
};

export default async function DashboardPage() {
  const user = await requireAuth();
  const metrics = await getDashboardMetrics();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Welcome back, {user.name ?? user.email}.
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {user.roleSlugs.length ? (
            user.roleSlugs.map((slug) => (
              <Badge key={slug} variant="secondary">
                {slug}
              </Badge>
            ))
          ) : (
            <Badge variant="outline">No roles assigned</Badge>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Revenue</CardDescription>
            <DollarSign className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardTitle className="text-3xl">
              ${Number(metrics.revenue.total).toLocaleString()}
            </CardTitle>
            <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="size-3 text-green-500" />
              ${Number(metrics.revenue.thisMonth).toLocaleString()} this month
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Avg order: ${Number(metrics.revenue.avgOrderValue).toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Orders</CardDescription>
            <ShoppingCart className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardTitle className="text-3xl">{metrics.orders.total}</CardTitle>
            <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              {metrics.orders.pending > 0 ? (
                <>
                  <Clock className="size-3 text-yellow-500" />
                  {metrics.orders.pending} pending
                </>
              ) : (
                "No pending orders"
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {metrics.orders.thisMonth} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Customers</CardDescription>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardTitle className="text-3xl">{metrics.customers.total}</CardTitle>
            <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="size-3 text-green-500" />
              +{metrics.customers.thisMonth} this month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Products</CardDescription>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardTitle className="text-3xl">{metrics.products.total}</CardTitle>
            <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              {metrics.products.active > 0 ? (
                <Badge variant="outline" className="text-xs">
                  {metrics.products.active} active
                </Badge>
              ) : null}
              {metrics.products.draft > 0 ? (
                <Badge variant="outline" className="text-xs">
                  {metrics.products.draft} draft
                </Badge>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Inventory</CardDescription>
            <PackageSearch className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardTitle className="text-3xl">{metrics.inventory.tracked}</CardTitle>
            <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              {metrics.inventory.outOfStock > 0 ? (
                <span className="flex items-center gap-1 text-red-500">
                  <AlertTriangle className="size-3" />
                  {metrics.inventory.outOfStock} out of stock
                </span>
              ) : metrics.inventory.lowStock > 0 ? (
                <span className="flex items-center gap-1 text-amber-500">
                  <AlertTriangle className="size-3" />
                  {metrics.inventory.lowStock} low stock
                </span>
              ) : (
                "All stocked"
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>
              Latest {metrics.recentOrders.length} orders
            </CardDescription>
          </CardHeader>
          <CardContent>
            {metrics.recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {metrics.recentOrders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono text-sm">
                        {o.orderNumber}
                      </TableCell>
                      <TableCell className="text-sm">
                        {o.customerName ?? "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {o.createdAt.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        ${Number(o.total).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`text-xs ${STATUS_STYLES[o.status] ?? ""}`}
                        >
                          {o.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            )}
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Orders by Status</CardTitle>
            <CardDescription>
              {metrics.orders.total} total orders
            </CardDescription>
          </CardHeader>
          <CardContent>
            {metrics.orders.byStatus.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            ) : (
              <div className="space-y-3">
                {metrics.orders.byStatus.map((s) => {
                  const pct = metrics.orders.total > 0
                    ? Math.round((s.count / metrics.orders.total) * 100)
                    : 0;
                  return (
                    <div key={s.status}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="capitalize">{s.status}</span>
                        <span className="text-muted-foreground">
                          {s.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
