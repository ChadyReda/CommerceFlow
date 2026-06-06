"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "./product-card";
import type { StoreProduct, StoreCategory, StoreCollection } from "../data";

interface ProductGridProps {
  products: StoreProduct[];
  categories: StoreCategory[];
  collections: StoreCollection[];
  activeCategory?: string;
  activeCollection?: string;
  searchQuery?: string;
  sortBy?: string;
}

interface CategoryNode extends StoreCategory {
  children: CategoryNode[];
}

function buildTree(items: StoreCategory[]): CategoryNode[] {
  const map = new Map<string, CategoryNode>();
  const roots: CategoryNode[] = [];
  for (const item of items) {
    map.set(item.id, { ...item, children: [] });
  }
  for (const node of map.values()) {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

function CategoryTreeItem({
  node,
  depth,
  activeSlug,
  onSelect,
}: {
  node: CategoryNode;
  depth: number;
  activeSlug?: string;
  onSelect: (slug: string) => void;
}) {
  return (
    <>
      <button
        type="button"
        className={`block w-full rounded px-2 py-1 text-left text-sm transition-colors ${
          activeSlug === node.slug
            ? "bg-primary/10 font-medium text-primary"
            : "text-muted-foreground hover:bg-accent"
        }`}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onClick={() => onSelect(node.slug)}
      >
        {node.name}
        <span className="ml-1 text-xs text-muted-foreground">
          ({node.productCount})
        </span>
      </button>
      {node.children.map((child) => (
        <CategoryTreeItem
          key={child.id}
          node={child}
          depth={depth + 1}
          activeSlug={activeSlug}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}

export function ProductGrid({
  products,
  categories,
  collections,
  activeCategory,
  activeCollection,
  searchQuery,
  sortBy,
}: ProductGridProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/shop/products?${params.toString()}`);
  }

  function clearFilters() {
    router.push("/shop/products");
  }

  const hasFilters = activeCategory || activeCollection || searchQuery || (sortBy && sortBy !== "newest");

  return (
    <div className="grid gap-8 lg:grid-cols-4">
      <aside className="space-y-6 lg:col-span-1">
        <div className="rounded-lg border p-4">
          <h3 className="mb-3 font-semibold">Categories</h3>
          <div className="space-y-1">
            <button
              type="button"
              className={`block w-full rounded px-2 py-1 text-left text-sm transition-colors ${
                !activeCategory ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-accent"
              }`}
              onClick={() => setParam("category", null)}
            >
              All
            </button>
            {(() => {
              const tree = buildTree(categories);
              return tree.map((node) => (
                <CategoryTreeItem
                  key={node.id}
                  node={node}
                  depth={0}
                  activeSlug={activeCategory}
                  onSelect={(slug) => setParam("category", slug)}
                />
              ));
            })()}
          </div>
        </div>

        {collections.length > 0 ? (
          <div className="rounded-lg border p-4">
            <h3 className="mb-3 font-semibold">Collections</h3>
            <div className="space-y-1">
              {collections.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`block w-full rounded px-2 py-1 text-left text-sm transition-colors ${
                    activeCollection === c.slug ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-accent"
                  }`}
                  onClick={() => setParam("collection", c.slug)}
                >
                  {c.name}
                  <span className="ml-1 text-xs text-muted-foreground">
                    ({c.productCount})
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </aside>

      <div className="lg:col-span-3">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-9"
              defaultValue={searchParams.get("search") ?? ""}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setParam("search", (e.target as HTMLInputElement).value || null);
                }
              }}
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              value={sortBy ?? "newest"}
              onChange={(e) => setParam("sort", e.target.value === "newest" ? null : e.target.value)}
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {hasFilters ? (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Filters:</span>
            {activeCategory ? (
              <Badge variant="secondary" className="gap-1">
                Category: {categories.find((c) => c.slug === activeCategory)?.path ?? activeCategory}
                <button onClick={() => setParam("category", null)}>
                  <X className="size-3" />
                </button>
              </Badge>
            ) : null}
            {activeCollection ? (
              <Badge variant="secondary" className="gap-1">
                Collection: {activeCollection}
                <button onClick={() => setParam("collection", null)}>
                  <X className="size-3" />
                </button>
              </Badge>
            ) : null}
            {searchQuery ? (
              <Badge variant="secondary" className="gap-1">
                Search: {searchQuery}
                <button onClick={() => setParam("search", null)}>
                  <X className="size-3" />
                </button>
              </Badge>
            ) : null}
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <SlidersHorizontal className="mr-1 size-3" />
              Clear all
            </Button>
          </div>
        ) : null}

        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-20 text-center">
            <p className="text-lg font-medium">No products found</p>
            <p className="text-sm text-muted-foreground">
              Try adjusting your filters or search term.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
