import { auth, signOut } from "@/auth";
import Link from "next/link";
import { ShoppingCart, ShoppingBag, User, Package, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getSettings } from "@/features/settings/data";
import { getCartItemCount } from "@/features/commerce/data";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const [settings, cartCount] = await Promise.all([
    getSettings(),
    session?.user?.id ? getCartItemCount(session.user.id) : 0,
  ]);

  const socialLinks = (settings?.socialLinks as { platform: string; url: string; label?: string }[]) ?? [];
  const address = (settings?.address as Record<string, string>) ?? {};
  const addressParts = [address.street, address.city, address.state, address.zip]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            {settings?.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={settings.logo} alt="" className="h-7 object-contain" />
            ) : (
              <ShoppingBag className="size-5" />
            )}
            {settings?.siteName ?? "CommerceFlow"}
          </Link>

          <nav className="flex items-center gap-6">
            <Link
              href="/"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Home
            </Link>
            <Link
              href="/shop/products"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Products
            </Link>

            <Link
              href="/cart"
              className="relative p-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              <ShoppingCart className="size-5" />
              {cartCount > 0 ? (
                <Badge className="absolute -right-2 -top-2 flex size-4 items-center justify-center p-0 text-[10px]">
                  {cartCount}
                </Badge>
              ) : null}
            </Link>

            {session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-8">
                    <User className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <p className="border-b px-2 py-1.5 text-xs text-muted-foreground">
                    {session.user.email}
                  </p>
                  <DropdownMenuItem asChild>
                    <Link href="/orders" className="cursor-pointer">
                      <Package className="mr-2 size-3" />
                      My Orders
                    </Link>
                  </DropdownMenuItem>
                  {session.user.roleSlugs.length ? (
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" className="cursor-pointer">
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                  ) : null}
                  <form
                    action={async () => {
                      "use server";
                      await signOut();
                    }}
                  >
                    <DropdownMenuItem asChild>
                      <button type="submit" className="flex w-full items-center gap-2 cursor-pointer">
                        <LogOut className="size-3" />
                        Sign out
                      </button>
                    </DropdownMenuItem>
                  </form>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild size="sm" variant="outline">
                <Link href="/login?callback=/products">Sign In</Link>
              </Button>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t py-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <h3 className="mb-3 font-semibold">
                {settings?.siteName ?? "CommerceFlow"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {addressParts || "Your one-stop ecommerce platform."}
              </p>
              {settings?.contactEmail ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  {settings.contactEmail}
                </p>
              ) : null}
              {settings?.contactPhone ? (
                <p className="text-sm text-muted-foreground">
                  {settings.contactPhone}
                </p>
              ) : null}
            </div>
            <div>
              <h3 className="mb-3 font-semibold">Shop</h3>
              <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
                <Link href="/shop/products" className="hover:text-foreground">All Products</Link>
                <Link href="/cart" className="hover:text-foreground">Cart</Link>
                <Link href="/orders" className="hover:text-foreground">My Orders</Link>
              </nav>
            </div>
            <div>
              <h3 className="mb-3 font-semibold">Pages</h3>
              <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
                <Link href="/" className="hover:text-foreground">Home</Link>
                <Link href="/about" className="hover:text-foreground">About</Link>
                <Link href="/contact" className="hover:text-foreground">Contact</Link>
                <Link href="/terms" className="hover:text-foreground">Terms</Link>
                <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
              </nav>
            </div>
            <div>
              <h3 className="mb-3 font-semibold">Contact</h3>
              <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
                {settings?.contactEmail ? (
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-foreground">
                    {settings.contactEmail}
                  </a>
                ) : null}
                {settings?.contactPhone ? (
                  <span>{settings.contactPhone}</span>
                ) : null}
              </nav>
              {socialLinks.length > 0 ? (
                <nav className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground">Follow Us</p>
                  {socialLinks.map((link, i) => (
                    <a
                      key={i}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-foreground"
                    >
                      {link.label || link.platform}
                    </a>
                  ))}
                </nav>
              ) : null}
            </div>
          </div>
          <div className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} {settings?.siteName ?? "CommerceFlow"}. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
