"use client";

import { useActionState } from "react";
import { subscribeToNewsletter } from "../actions";

export function NewsletterForm({
  placeholder,
  buttonText,
  background,
}: {
  placeholder: string;
  buttonText: string;
  background: string;
}) {
  const [state, formAction, pending] = useActionState(subscribeToNewsletter, null);

  return (
    <form action={formAction} className="mt-6">
      {state?.success === false ? (
        <p className="mb-2 text-sm text-red-500">{state.message}</p>
      ) : null}
      {state?.success === true ? (
        <p className="mb-2 text-sm text-green-600">{state.message}</p>
      ) : (
        <div className="flex gap-2">
          <input
            type="email"
            name="email"
            required
            placeholder={placeholder || "your@email.com"}
            className="flex h-10 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="submit"
            disabled={pending}
            className={`flex h-10 items-center rounded-md px-5 text-sm font-medium shadow transition-colors hover:opacity-90 disabled:opacity-50 ${
              background === "dark"
                ? "bg-background text-foreground"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            {pending ? "Subscribing..." : buttonText || "Subscribe"}
          </button>
        </div>
      )}
    </form>
  );
}
