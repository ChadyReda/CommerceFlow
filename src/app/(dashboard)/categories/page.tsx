import { requirePermission, can } from "@/features/permissions/lib/guard";
import { listCategories, getCategoryOptions } from "@/features/categories/data";
import { CategoryTree } from "@/features/categories/components/category-tree";
import { CreateCategoryForm } from "@/features/categories/components/create-category-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { FolderTree } from "lucide-react";

export default async function CategoriesPage() {
  await requirePermission("product:read");
  const [canCreate, tree, categoryOptions] = await Promise.all([
    can("product:create"),
    listCategories(),
    getCategoryOptions(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <FolderTree className="size-5 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Categories
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Organize products into a hierarchical category tree.
          </p>
        </div>
        {canCreate ? <CreateCategoryForm categories={categoryOptions} /> : null}
      </div>

      <div className="rounded-lg border p-4">
        {tree.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            No categories yet. Create one to organize your products.
          </p>
        ) : (
          <CategoryTree nodes={tree} />
        )}
      </div>
    </div>
  );
}
