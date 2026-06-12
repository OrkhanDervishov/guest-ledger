"use client";

import Link from "next/link";
import { ReactNode, useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { getStoredUser } from "@/lib/storage";
import type { User } from "@/lib/types";
import { Card, LinkButton } from "@/components/ui";

export function AdminGuard({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  if (user === undefined) {
    return <div className="mx-auto max-w-7xl px-4 py-8">Checking admin access...</div>;
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <Card>
          <ShieldAlert className="h-8 w-8 text-warning" />
          <h1 className="mt-3 text-2xl font-bold">Admin access required</h1>
          <p className="mt-2 text-slate-600">Login with an admin demo account such as admin@example.com to manage content.</p>
          <div className="mt-4 flex gap-3">
            <LinkButton href="/login">Login</LinkButton>
            <Link href="/" className="inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold hover:bg-panel">Back home</Link>
          </div>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
