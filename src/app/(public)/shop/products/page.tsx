import { listStoreProducts, listStoreCategories, listStoreCollections } from "@/features/storefront/data";
import { ProductGrid } from "@/features/storefront/components/product-grid";

interface Props {
  searchParams: Promise<{ category?: string; collection?: string; search?: string; sort?: string }>;
}

export default async function ShopProductsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const [products, categories, collections] = await Promise.all([
    listStoreProducts({
      categorySlug: sp.category,
      collectionSlug: sp.collection,
      search: sp.search,
      sort: sp.sort as "newest" | "price-asc" | "price-desc" | undefined,
    }),
    listStoreCategories(),
    listStoreCollections(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Products</h1>
        <p className="mt-1 text-muted-foreground">
          Browse our collection of products.
        </p>
      </div>

      <ProductGrid
        products={products}
        categories={categories}
        collections={collections}
        activeCategory={sp.category}
        activeCollection={sp.collection}
        searchQuery={sp.search}
        sortBy={sp.sort}
      />
    </div>
  );
}
