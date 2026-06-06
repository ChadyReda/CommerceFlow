"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { registerUser, type RegisterResult } from "../actions/register";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function RegisterForm() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<
    RegisterResult | undefined,
    FormData
  >(registerUser, undefined);

  // On success, sign the user straight in and land them on the dashboard.
  useEffect(() => {
    if (state?.ok) {
      const email = (document.getElementById("email") as HTMLInputElement)
        ?.value;
      const password = (
        document.getElementById("password") as HTMLInputElement
      )?.value;
      void signIn("credentials", {
        email,
        password,
        redirect: false,
      }).then(() => {
        router.push("/after-login");
        router.refresh();
      });
    }
  }, [state, router]);

  const fe = state?.fieldErrors ?? {};

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-2xl">Create account</CardTitle>
        <CardDescription>Get started with CommerceFlow.</CardDescription>
      </CardHeader>
      <form action={formAction}>
        <CardContent className="space-y-4">
          {state?.error ? (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {state.error}
            </p>
          ) : null}
          <Field
            id="name"
            label="Name"
            type="text"
            autoComplete="name"
            errors={fe.name}
          />
          <Field
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            errors={fe.email}
          />
          <Field
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            errors={fe.password}
          />
          <Field
            id="confirmPassword"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            errors={fe.confirmPassword}
          />
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Creating…" : "Create account"}
          </Button>
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

function Field({
  id,
  label,
  type,
  autoComplete,
  errors,
}: {
  id: string;
  label: string;
  type: string;
  autoComplete: string;
  errors?: string[];
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} type={type} autoComplete={autoComplete} required />
      {errors?.length ? (
        <p className="text-xs text-destructive">{errors[0]}</p>
      ) : null}
    </div>
  );
}
