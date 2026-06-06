import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePermission } from "@/features/permissions/lib/guard";
import { getProductType } from "@/features/product-types/data";
import { FieldEditor } from "@/features/product-types/components/field-editor";
import { DeleteTypeButton } from "@/features/product-types/components/delete-type-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function ProductTypeDetailPage({
  params,
}: {
  params: Promise<{ typeId: string }>;
}) {
  await requirePermission("product:read");
  const { typeId } = await params;

  const pt = await getProductType(typeId);
  if (!pt) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link href="/product-types">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                {pt.name}
              </h1>
              <Badge variant={pt.isSystem ? "secondary" : "outline"}>
                {pt.isSystem ? "System" : "Custom"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {pt.description ?? pt.slug}
            </p>
          </div>
        </div>
        {!pt.isSystem ? <DeleteTypeButton id={typeId} /> : null}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">
          Custom Fields
        </h2>
        <FieldEditor
          typeId={typeId}
          fields={pt.fields.map((f) => ({
            id: f.id,
            name: f.name,
            slug: f.slug,
            fieldType: f.fieldType,
            required: f.required,
            ordinal: f.ordinal,
            options: f.options as { label: string; value: string }[] | null,
            placeholder: f.placeholder,
          }))}
        />
      </div>
    </div>
  );
}
