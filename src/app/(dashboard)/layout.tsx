import { requireAuth, hasRole, can } from "@/features/permissions/lib/guard";
import { Sidebar, type NavItem } from "@/components/dashboard/sidebar";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { UserMenu } from "@/components/dashboard/user-menu";
import type { PermissionSlug } from "@/features/permissions/types";

const NAV: { item: NavItem; permission?: PermissionSlug }[] = [
  { item: { href: "/dashboard", label: "Dashboard", icon: "dashboard" } },
  {
    item: { href: "/products", label: "Products", icon: "products" },
    permission: "product:read",
  },
  {
    item: {
      href: "/product-types",
      label: "Product Types",
      icon: "productTypes",
    },
    permission: "product:read",
  },
  {
    item: { href: "/users", label: "Users", icon: "users" },
    permission: "user:read",
  },
  {
    item: { href: "/groups", label: "Groups", icon: "groups" },
    permission: "group:read",
  },
  {
    item: { href: "/roles", label: "Roles", icon: "roles" },
    permission: "role:read",
  },
  {
    item: { href: "/permissions", label: "Permissions", icon: "permissions" },
    permission: "permission:read",
  },
  {
    item: {
      href: "/metadata",
      label: "Table Registry",
      icon: "metadata",
    },
    permission: "permission:read",
  },
  {
    item: {
      href: "/form-designer",
      label: "Form Designer",
      icon: "formDesigner",
    },
    permission: "permission:read",
  },
  {
    item: {
      href: "/product-layouts",
      label: "Product Layouts",
      icon: "productLayouts",
    },
    permission: "product:read",
  },
  {
    item: { href: "/categories", label: "Categories", icon: "categories" },
    permission: "product:read",
  },
  {
    item: { href: "/collections", label: "Collections", icon: "collections" },
    permission: "product:read",
  },
  {
    item: { href: "/inventory", label: "Inventory", icon: "inventory" },
    permission: "product:read",
  },
  {
    item: { href: "/dashboard/orders", label: "Orders", icon: "orders" },
    permission: "product:read",
  },
  {
    item: { href: "/cms", label: "CMS Pages", icon: "cms" },
    permission: "product:read",
  },
  {
    item: { href: "/settings", label: "Settings", icon: "settings" },
    permission: "product:read",
  },
  {
    item: { href: "/ai", label: "AI Tools", icon: "ai" },
    permission: "product:read",
  },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();

  // Only users with at least one role can access the dashboard.
  if (user.roleSlugs.length === 0) {
    const { redirect } = await import("next/navigation");
    redirect("/403");
  }

  // Only surface nav entries the user is allowed to open.
  const checks = await Promise.all(
    NAV.map(async ({ item, permission }) =>
      !permission || (await can(permission)) ? item : null,
    ),
  );
  const items = checks.filter((i): i is NavItem => i !== null);

  return (
    <div className="flex min-h-screen">
      <Sidebar items={items} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b px-6">
          <div className="flex items-center">
            <MobileNav items={items} />
            <div className="md:hidden font-semibold">CommerceFlow</div>
          </div>
          <div className="ml-auto">
            <UserMenu
              name={user.name}
              email={user.email}
              image={user.image}
            />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
