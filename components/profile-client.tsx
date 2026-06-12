"use client";

import { useEffect, useState } from "react";
import { UserCircle } from "lucide-react";
import type { User } from "@/lib/types";
import { getQuestStates, getStoredUser } from "@/lib/storage";
import { Card, LinkButton } from "@/components/ui";

export function ProfileClient() {
  const [user, setUser] = useState<User | null>(null);
  const [counts, setCounts] = useState({ completed: 0, active: 0 });

  useEffect(() => {
    setUser(getStoredUser());
    const states = Object.values(getQuestStates());
    setCounts({
      completed: states.filter((state) => state.status === "COMPLETED").length,
      active: states.filter((state) => state.status === "IN_PROGRESS").length
    });
  }, []);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <Card>
          <h1 className="text-2xl font-bold">Profile</h1>
          <p className="mt-2 text-slate-600">Login or create an account to maintain independent quest statuses.</p>
          <div className="mt-4 flex gap-3">
            <LinkButton href="/login">Login</LinkButton>
            <LinkButton href="/register" variant="secondary">Register</LinkButton>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Card>
        <UserCircle className="h-10 w-10 text-brand" />
        <h1 className="mt-3 text-3xl font-bold">{user.name}</h1>
        <p className="mt-1 text-slate-600">{user.email}</p>
        <p className="mt-2 inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">{user.role}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-md bg-panel p-4">
            <div className="text-3xl font-bold">{counts.completed}</div>
            <div className="text-sm text-slate-600">completed quests</div>
          </div>
          <div className="rounded-md bg-panel p-4">
            <div className="text-3xl font-bold">{counts.active}</div>
            <div className="text-sm text-slate-600">active quests</div>
          </div>
        </div>
      </Card>
    </div>
  );
}
