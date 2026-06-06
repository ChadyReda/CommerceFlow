"use client";

import Link from "next/link";
import { Trash2, Minus, Plus, ShoppingCart, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { updateCartItemQuantity, removeFromCart } from "../actions";
import type { CartWithItems } from "../types";
import { useRouter } from "next/navigation";

interface CartPageProps {
  cart: CartWithItems;
}

export function CartPage({ cart }: CartPageProps) {
  const router = useRouter();

  const subtotal = cart.items.reduce(
    (sum, i) => sum + Number(i.product.price) * i.quantity,
    0,
  );

  if (cart.items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ShoppingCart className="mb-4 size-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Your cart is empty</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Looks like you haven&apos;t added anything yet.
        </p>
        <Button asChild className="mt-6">
          <Link href="/shop/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/shop/products">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-sm text-muted-foreground">
            {cart.items.length} item{cart.items.length !== 1 && "s"}
          </p>
        </div>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead className="w-32 text-center">Quantity</TableHead>
              <TableHead className="w-24 text-right">Price</TableHead>
              <TableHead className="w-24 text-right">Total</TableHead>
              <TableHead className="w-16" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {cart.items.map((item) => {
              const total = Number(item.product.price) * item.quantity;
              return (
                <TableRow key={item.id}>
                  <TableCell>
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="font-medium hover:underline"
                    >
                      {item.product.name}
                    </Link>
                    {item.options && Object.keys(item.options as Record<string, string>).length > 0 ? (
                      <div className="mt-0.5 flex flex-wrap gap-1.5">
                        {Object.entries(item.options as Record<string, string>).map(([key, val]) => (
                          <span key={key} className="text-[11px] text-muted-foreground">
                            {key}: <span className="font-medium text-foreground">{val}</span>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={async () => {
                          await updateCartItemQuantity(
                            item.id,
                            item.quantity - 1,
                          );
                          router.refresh();
                        }}
                      >
                        <Minus className="size-3" />
                      </Button>
                      <Input
                        className="h-8 w-14 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        value={item.quantity}
                        type="number"
                        min={1}
                        onChange={async (e) => {
                          const val = parseInt(e.target.value, 10);
                          if (val > 0) {
                            await updateCartItemQuantity(item.id, val);
                            router.refresh();
                          }
                        }}
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-8"
                        onClick={async () => {
                          await updateCartItemQuantity(
                            item.id,
                            item.quantity + 1,
                          );
                          router.refresh();
                        }}
                      >
                        <Plus className="size-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    ${Number(item.product.price).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    ${total.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive"
                      onClick={async () => {
                        await removeFromCart(item.id);
                        router.refresh();
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col items-end gap-3">
        <div className="w-80 space-y-1 rounded-lg border p-4">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Shipping</span>
            <span>{subtotal >= 100 ? "Free" : "$10.00"}</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Tax (8%)</span>
            <span>${(subtotal * 0.08).toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>
              $
              {(
                subtotal +
                (subtotal >= 100 ? 0 : 10) +
                subtotal * 0.08
              ).toFixed(2)}
            </span>
          </div>
        </div>
        <Button asChild size="lg">
          <Link href="/checkout">Proceed to Checkout</Link>
        </Button>
      </div>
    </div>
  );
}
