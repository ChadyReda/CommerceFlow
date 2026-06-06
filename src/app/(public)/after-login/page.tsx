import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function AfterLoginPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.roleSlugs?.length) {
    redirect("/dashboard");
  }

  redirect("/");
}
