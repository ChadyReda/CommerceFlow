import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getOrderWithDetails } from "@/features/commerce/data";
import { OrderDetail } from "@/features/commerce/components/order-detail";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function PublicOrderDetailPage({ params }: Props) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;
  const order = await getOrderWithDetails(id);

  if (!order || order.userId !== session.user.id) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <OrderDetail order={order} />
    </div>
  );
}
