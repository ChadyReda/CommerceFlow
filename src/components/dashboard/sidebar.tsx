"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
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

export interface NavItem {
  href: string;
  label: string;
  icon: keyof typeof ICONS;
}

export function Sidebar({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  const bestMatchHref = [...items]
    .filter((i) => pathname === i.href || pathname.startsWith(i.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <aside className="hidden w-60 shrink-0 border-r bg-muted/20 md:block">
      <div className="flex h-14 items-center border-b px-6">
        <span className="font-semibold">CommerceFlow</span>
      </div>
      <nav className="flex flex-col gap-1 p-3">
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          const active = item.href === bestMatchHref;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
