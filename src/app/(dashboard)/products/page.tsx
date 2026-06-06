import { requirePermission, can } from "@/features/permissions/lib/guard";
import { listProducts, getProductsCollectionIds } from "@/features/products/data";
import { listProductTypes, getProductTypeFields } from "@/features/product-types/data";
import { listLayouts } from "@/features/product-layout/data";
import { getCategoryOptions } from "@/features/categories/data";
import { getCollectionOptions } from "@/features/collections/data";
import { CreateProductForm } from "@/features/products/components/create-product-form";
import { EditProductButton } from "@/features/products/components/edit-product-button";
import Link from "next/link";
import { DeleteProductButton } from "@/features/products/components/delete-product-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default async function ProductsPage() {
  await requirePermission("product:read");
  const [canCreate, canUpdate, canDelete, productTypes, allCategories, allCollections, layouts] = await Promise.all([
    can("product:create"),
    can("product:update"),
    can("product:delete"),
    listProductTypes(),
    getCategoryOptions(),
    getCollectionOptions(),
    listLayouts(),
  ]);

  const typeOptions = await Promise.all(
    productTypes.map(async (t) => ({
      id: t.id,
      name: t.name,
      fields: await getProductTypeFields(t.id),
    })),
  );

  const products = await listProducts();
  const collectionMap = await getProductsCollectionIds(products.map((p) => p.id));

  const typeMap = new Map(productTypes.map((t) => [t.id, t.name]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">
            Each product gets a dedicated Manager role with scoped CRUD
            permissions.
          </p>
        </div>
        {canCreate ? <CreateProductForm productTypes={typeOptions} categories={allCategories} collections={allCollections} layouts={layouts} /> : null}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  No products yet.
                </TableCell>
              </TableRow>
            ) : (
              products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/products/${p.slug}`}
                      className="hover:underline"
                    >
                      {p.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {p.typeName ? (
                      <Badge variant="outline" className="font-mono text-xs">
                        {p.typeName}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>${p.price}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        p.status === "active"
                          ? "default"
                          : p.status === "draft"
                            ? "outline"
                            : "secondary"
                      }
                    >
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {p.createdAt.toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {canUpdate ? (
                        <EditProductButton
                          product={{
                            id: p.id,
                            name: p.name,
                            price: p.price,
                            description: p.description,
                            compareAtPrice: p.compareAtPrice,
                            status: p.status,
                            typeId: p.typeId,
                            categoryId: p.categoryId,
                            layoutId: p.layoutId,
                            customFields: p.customFields as Record<string, unknown>,
                            collectionIds: collectionMap.get(p.id) ?? [],
                          }}
                          productTypes={typeOptions}
                          categories={allCategories}
                          collections={allCollections}
                          layouts={layouts}
                        />
                      ) : null}
                      {canDelete ? <DeleteProductButton id={p.id} /> : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
