import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getCartWithItems } from "@/features/commerce/data";
import { CartPage } from "@/features/commerce/components/cart-page";

export default async function PublicCartPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callback=/cart");

  const cart = await getCartWithItems(session.user.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {cart ? (
        <CartPage cart={cart} />
      ) : (
        <CartPage
          cart={{
            id: "",
            userId: session.user.id,
            status: "active",
            items: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          }}
        />
      )}
    </div>
  );
}
