"use client";

import Link from "next/link";
import { Database, FileJson, Gamepad2, MapPin, ScrollText } from "lucide-react";
import { AdminGuard } from "@/components/admin-guard";

const links = [
  { href: "/admin", label: "Dashboard", icon: Database },
  { href: "/admin/games", label: "Games", icon: Gamepad2 },
  { href: "/admin/npcs", label: "NPCs", icon: MapPin },
  { href: "/admin/quests", label: "Quests", icon: ScrollText },
  { href: "/admin/import", label: "Import", icon: FileJson }
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr] lg:px-8">
        <aside className="h-fit rounded-lg border border-line bg-white p-3 shadow-sm">
          <div className="px-3 py-2 text-sm font-bold uppercase tracking-wide text-slate-500">Admin CMS</div>
          <nav className="mt-2 grid gap-1">
            {links.map((item) => (
              <Link key={item.href} href={item.href} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold hover:bg-panel">
                <item.icon className="h-4 w-4 text-brand" />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <section>{children}</section>
      </div>
    </AdminGuard>
  );
}
