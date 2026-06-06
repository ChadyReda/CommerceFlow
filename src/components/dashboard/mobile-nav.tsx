"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  Users,
  UsersRound,
  ShieldCheck,
  KeyRound,
  Package,
  Tags,
  FolderTree,
  Database,
  LayoutTemplate,
  PackageSearch,
  ShoppingCart,
  ListOrdered,
  FileText,
  Cog,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavItem } from "./sidebar";

const ICONS = {
  dashboard: LayoutDashboard,
  users: Users,
  groups: UsersRound,
  roles: ShieldCheck,
  permissions: KeyRound,
  products: Package,
  productTypes: Tags,
  metadata: Database,
  formDesigner: LayoutTemplate,
  productLayouts: LayoutDashboard,
  categories: FolderTree,
  collections: Tags,
  inventory: PackageSearch,
  cart: ShoppingCart,
  orders: ListOrdered,
  cms: FileText,
  settings: Cog,
  ai: Sparkles,
} as const;

export function MobileNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const bestMatchHref = [...items]
    .filter((i) => pathname === i.href || pathname.startsWith(i.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="mr-2 flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-accent md:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </button>

      <div
        className={cn(
          "fixed inset-0 z-50 transition-opacity duration-200 md:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <div
          className="fixed inset-0 bg-black/50"
          onClick={() => setOpen(false)}
        />
        <aside
          className={cn(
            "fixed inset-y-0 left-0 flex w-64 flex-col border-r bg-background transition-transform duration-200",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b px-4">
            <span className="font-semibold">CommerceFlow</span>
            <button
              onClick={() => setOpen(false)}
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto p-3">
            {items.map((item) => {
              const Icon = ICONS[item.icon];
              const active = item.href === bestMatchHref;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
      </div>
    </>
  );
}