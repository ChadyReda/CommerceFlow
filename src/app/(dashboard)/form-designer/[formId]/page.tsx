import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePermission } from "@/features/permissions/lib/guard";
import { getForm, getAvailableFields } from "@/features/form-designer/data";
import { FormDesigner } from "@/features/form-designer/components/form-designer";
import { Button } from "@/components/ui/button";

export default async function FormDesignerDetailPage({
  params,
}: {
  params: Promise<{ formId: string }>;
}) {
  await requirePermission("permission:read");
  const { formId } = await params;

  const formDef = await getForm(formId);
  if (!formDef) notFound();

  const placedFieldIds = formDef.tabs
    .flatMap((t) => t.sections)
    .flatMap((s) => s.fields)
    .map((f) => f.fieldId);

  const availableFields = await getAvailableFields(
    formDef.tableId,
    placedFieldIds,
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link href="/form-designer">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {formDef.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {formDef.tableName ?? formDef.tableId} &middot; {formDef.slug}
          </p>
        </div>
      </div>

      <FormDesigner
        formDef={formDef}
        availableFields={availableFields}
      />
    </div>
  );
}
