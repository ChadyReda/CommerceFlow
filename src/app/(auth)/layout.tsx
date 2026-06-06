export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-muted/30 p-4">
      <div className="text-center">
        <h1 className="text-xl font-bold tracking-tight">CommerceFlow</h1>
        <p className="text-sm text-muted-foreground">
          Schema-driven commerce platform
        </p>
      </div>
      {children}
    </div>
  );
}
