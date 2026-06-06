"use client";

import { X, ArrowUpRight, ArrowDownRight } from "lucide-react";
import type { TransactionWithUser } from "../types";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const TYPE_LABEL: Record<string, { label: string; color: "default" | "secondary" | "destructive" | "outline" }> = {
  adjustment: { label: "Adjustment", color: "outline" },
  restock: { label: "Restock", color: "default" },
  sale: { label: "Sale", color: "destructive" },
  return: { label: "Return", color: "secondary" },
  transfer: { label: "Transfer", color: "outline" },
};

export function TransactionHistory({
  transactions,
  productName,
  onClose,
}: {
  transactions: TransactionWithUser[];
  productName: string;
  onClose: () => void;
}) {
  return (
    <div className="rounded-lg border">
      <div className="flex items-center justify-between border-b px-4 py-2">
        <p className="text-sm font-medium">{productName} &mdash; History</p>
        <Button variant="ghost" size="icon" className="size-7" onClick={onClose}>
          <X className="size-4" />
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead className="text-right">Qty</TableHead>
            <TableHead>Note</TableHead>
            <TableHead>By</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="text-center text-muted-foreground"
              >
                No transactions yet.
              </TableCell>
            </TableRow>
          ) : (
            transactions.map((txn) => {
              const meta = TYPE_LABEL[txn.type] ?? {
                label: txn.type,
                color: "outline" as const,
              };
              const isPositive = txn.quantity > 0;

              return (
                <TableRow key={txn.id}>
                  <TableCell>
                    <Badge variant={meta.color} className="text-[10px]">
                      {meta.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`inline-flex items-center gap-0.5 font-mono text-sm tabular-nums ${
                        isPositive
                          ? "text-green-600"
                          : "text-destructive"
                      }`}
                    >
                      {isPositive ? (
                        <ArrowUpRight className="size-3" />
                      ) : (
                        <ArrowDownRight className="size-3" />
                      )}
                      {isPositive ? "+" : ""}
                      {txn.quantity}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-40 truncate">
                    {txn.note ?? "\u2014"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {txn.createdByName ?? "\u2014"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                    {new Date(txn.createdAt).toLocaleDateString()}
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
