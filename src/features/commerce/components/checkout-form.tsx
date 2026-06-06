"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowLeft, Loader2, CreditCard } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { placeOrder } from "../actions";
import type { CartWithItems } from "../types";

const addressSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  street: z.string().min(3, "Street address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  zip: z.string().min(3, "ZIP code is required"),
  country: z.string().min(2, "Country is required"),
  phone: z.string().optional(),
});

type AddressData = z.infer<typeof addressSchema>;

interface CheckoutFormProps {
  cart: CartWithItems;
}

export function CheckoutForm({ cart }: CheckoutFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cart.items.reduce(
    (sum, i) => sum + Number(i.product.price) * i.quantity,
    0,
  );
  const shippingCost = subtotal >= 100 ? 0 : 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shippingCost + tax;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: "",
      street: "",
      city: "",
      state: "",
      zip: "",
      country: "US",
      phone: "",
    },
  });

  async function onSubmit(data: AddressData) {
    setSubmitting(true);
    try {
      const result = await placeOrder(data);
      router.push(`/orders/${result.orderId}?success=true`);
    } catch {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/cart">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 space-y-6"
        >
          <div className="rounded-lg border p-4">
            <h2 className="mb-4 font-semibold">Shipping Address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" placeholder="John Doe" {...register("fullName")} />
                {errors.fullName ? (
                  <p className="text-sm text-destructive">{errors.fullName.message}</p>
                ) : null}
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="street">Street Address</Label>
                <Input id="street" placeholder="123 Main St" {...register("street")} />
                {errors.street ? (
                  <p className="text-sm text-destructive">{errors.street.message}</p>
                ) : null}
              </div>
              <div>
                <Label htmlFor="city">City</Label>
                <Input id="city" placeholder="New York" {...register("city")} />
                {errors.city ? (
                  <p className="text-sm text-destructive">{errors.city.message}</p>
                ) : null}
              </div>
              <div>
                <Label htmlFor="state">State</Label>
                <Input id="state" placeholder="NY" {...register("state")} />
                {errors.state ? (
                  <p className="text-sm text-destructive">{errors.state.message}</p>
                ) : null}
              </div>
              <div>
                <Label htmlFor="zip">ZIP Code</Label>
                <Input id="zip" placeholder="10001" {...register("zip")} />
                {errors.zip ? (
                  <p className="text-sm text-destructive">{errors.zip.message}</p>
                ) : null}
              </div>
              <div>
                <Label htmlFor="country">Country</Label>
                <Input id="country" placeholder="US" {...register("country")} />
                {errors.country ? (
                  <p className="text-sm text-destructive">{errors.country.message}</p>
                ) : null}
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="phone">Phone (optional)</Label>
                <Input id="phone" placeholder="+1 555-0000" {...register("phone")} />
                {errors.phone ? (
                  <p className="text-sm text-destructive">{errors.phone.message}</p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <h2 className="mb-4 font-semibold">Payment Method</h2>
            <div className="flex items-center gap-3 rounded-md bg-muted p-3">
              <CreditCard className="size-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Cash on Delivery</p>
                <p className="text-xs text-muted-foreground">
                  Pay when you receive your order
                </p>
              </div>
              <Badge variant="outline" className="ml-auto">
                COD
              </Badge>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Placing Order...
              </>
            ) : (
              `Place Order — $${total.toFixed(2)}`
            )}
          </Button>
        </form>
      </div>

      <div className="lg:col-span-2">
        <div className="rounded-lg border p-4">
          <h2 className="mb-4 font-semibold">Order Summary</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="text-center">Qty</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cart.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="text-sm">
                    <div>{item.product.name}</div>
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
                  <TableCell className="text-center text-sm">
                    {item.quantity}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    ${Number(item.product.price).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span>{shippingCost === 0 ? "Free" : `$${shippingCost.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
