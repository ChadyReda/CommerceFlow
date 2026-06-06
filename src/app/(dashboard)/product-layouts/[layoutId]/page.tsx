import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePermission } from "@/features/permissions/lib/guard";
import { getLayout } from "@/features/product-layout/data";
import { LayoutBuilder } from "@/features/product-layout/components/layout-builder";
import { DeleteLayoutButton } from "@/features/product-layout/components/delete-layout-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function LayoutDesignerPage({
  params,
}: {
  params: Promise<{ layoutId: string }>;
}) {
  await requirePermission("product:read");
  const { layoutId } = await params;

  const layout = await getLayout(layoutId);
  if (!layout) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link href="/product-layouts">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                {layout.name}
              </h1>
              {layout.isDefault ? (
                <Badge variant="default">Default</Badge>
              ) : null}
            </div>
            {layout.description ? (
              <p className="text-sm text-muted-foreground">
                {layout.description}
              </p>
            ) : null}
          </div>
        </div>
        <DeleteLayoutButton id={layout.id} />
      </div>

      <LayoutBuilder layout={layout} />
    </div>
  );
}
