"use client";

import { useState } from "react";
import { AlertTriangle, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import type { InventoryItemWithProduct, TransactionWithUser } from "../types";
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

export function InventoryList({
  items,
  onViewTransactions,
}: {
  items: InventoryItemWithProduct[];
  onViewTransactions: (itemId: string, productName: string) => void;
}) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Price</TableHead>
            <TableHead className="text-right">Stock</TableHead>
            <TableHead className="text-right">Threshold</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-24" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={6}
                className="text-center text-muted-foreground"
              >
                No inventory items tracked yet. Adjust stock for a product to
                begin.
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => {
              const isLow = item.quantity <= item.lowStockThreshold;
              const isOut = item.quantity <= 0;

              return (
                <TableRow
                  key={item.id}
                  className={cn(
                    isOut && "bg-destructive/5",
                    isLow && !isOut && "bg-amber-50",
                  )}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Package className="size-4 text-muted-foreground shrink-0" />
                      <span className="font-medium">{item.productName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    ${item.productPrice}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "text-right font-mono text-sm tabular-nums font-medium",
                      isOut && "text-destructive",
                      isLow && !isOut && "text-amber-600",
                    )}
                  >
                    {item.quantity}
                  </TableCell>
                  <TableCell className="text-right text-sm text-muted-foreground">
                    {item.lowStockThreshold}
                  </TableCell>
                  <TableCell>
                    {isOut ? (
                      <Badge
                        variant="destructive"
                        className="text-[10px] whitespace-nowrap"
                      >
                        <AlertTriangle className="size-3 mr-1" />
                        Out of stock
                      </Badge>
                    ) : isLow ? (
                      <Badge
                        variant="outline"
                        className="text-[10px] border-amber-400 text-amber-700 whitespace-nowrap"
                      >
                        <AlertTriangle className="size-3 mr-1" />
                        Low stock
                      </Badge>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="text-[10px] whitespace-nowrap"
                      >
                        In stock
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs"
                      onClick={() =>
                        onViewTransactions(item.id, item.productName)
                      }
                    >
                      History
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
