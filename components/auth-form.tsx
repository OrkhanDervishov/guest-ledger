"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { KeyRound, Mail, UserPlus } from "lucide-react";
import { Button, Card, LinkButton } from "@/components/ui";
import { storeUser } from "@/lib/storage";

export function AuthForm({ mode }: { mode: "login" | "register" | "reset" }) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "player@example.com");
    const name = String(data.get("name") || email.split("@")[0] || "Player");
    const role = email.toLowerCase().includes("admin") ? "ADMIN" : "USER";

    if (mode === "reset") {
      setMessage("Password reset link prepared. In production this route emails a signed reset token.");
      return;
    }

    storeUser({ id: role === "ADMIN" ? "local-admin" : "local-player", name, email, role });
    router.push("/profile");
  }

  const title = mode === "login" ? "Login" : mode === "register" ? "Create account" : "Reset password";

  return (
    <div className="mx-auto flex min-h-[calc(100vh-72px)] max-w-lg items-center px-4 py-10">
      <Card className="w-full">
        <div className="mb-5">
          {mode === "register" ? <UserPlus className="h-7 w-7 text-brand" /> : <KeyRound className="h-7 w-7 text-brand" />}
          <h1 className="mt-3 text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {mode === "reset" ? "Request a reset token for your account." : "Use admin@example.com for the demo admin dashboard, or any other email for a player profile."}
          </p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          {mode === "register" && (
            <label className="block">
              <span className="text-sm font-semibold">Name</span>
              <input name="name" required className="mt-1 h-11 w-full rounded-md border border-line px-3" placeholder="Astra" />
            </label>
          )}
          <label className="block">
            <span className="text-sm font-semibold">Email</span>
            <div className="mt-1 flex h-11 items-center rounded-md border border-line bg-white px-3">
              <Mail className="mr-2 h-4 w-4 text-slate-400" />
              <input name="email" type="email" required className="w-full outline-none" placeholder="player@example.com" />
            </div>
          </label>
          {mode !== "reset" && (
            <label className="block">
              <span className="text-sm font-semibold">Password</span>
              <input name="password" type="password" required className="mt-1 h-11 w-full rounded-md border border-line px-3" placeholder="••••••••" />
            </label>
          )}
          {message && <p className="rounded-md bg-emerald-50 p-3 text-sm font-medium text-emerald-700">{message}</p>}
          <Button type="submit" className="w-full">
            {title}
          </Button>
        </form>
        <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
          {mode !== "login" && <LinkButton href="/login" variant="ghost">Back to login</LinkButton>}
          {mode === "login" && <LinkButton href="/register" variant="ghost">Create account</LinkButton>}
          {mode !== "reset" && <LinkButton href="/reset-password" variant="ghost">Forgot password</LinkButton>}
        </div>
      </Card>
    </div>
  );
}
