"use client";

import { LogOut, UserCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@/lib/types";
import { getStoredUser, storeUser } from "@/lib/storage";
import { Button, LinkButton } from "@/components/ui";

export function AuthNav() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
    const sync = () => setUser(getStoredUser());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <LinkButton href="/login" variant="secondary">
          Login
        </LinkButton>
        <LinkButton href="/register" className="hidden sm:inline-flex">
          Register
        </LinkButton>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/profile" className="hidden items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold hover:bg-panel sm:flex">
        <UserCircle className="h-5 w-5 text-brand" />
        {user.name}
      </Link>
      <Button
        variant="ghost"
        aria-label="Logout"
        onClick={() => {
          storeUser(null);
          setUser(null);
        }}
      >
        <LogOut className="h-5 w-5" />
      </Button>
    </div>
  );
}
