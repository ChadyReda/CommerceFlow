import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getCartWithItems } from "@/features/commerce/data";
import { CheckoutForm } from "@/features/commerce/components/checkout-form";

export default async function PublicCheckoutPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callback=/checkout");

  const cart = await getCartWithItems(session.user.id);
  if (!cart || cart.items.length === 0) redirect("/cart");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <CheckoutForm cart={cart} />
    </div>
  );
}
