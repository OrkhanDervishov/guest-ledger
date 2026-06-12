"use client";

import { Plus, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { getContent, resetContent, type ContentState } from "@/lib/content-store";
import { Card, LinkButton, Button, Notice } from "@/components/ui";

export function AdminDashboard() {
  const [content, setContent] = useState<ContentState>(() => ({ games: [], npcs: [], quests: [] }));
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const sync = () => setContent(getContent());
    sync();
    window.addEventListener("content-change", sync);
    return () => window.removeEventListener("content-change", sync);
  }, []);

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="mt-2 text-slate-600">Create and manage demo content without editing code, SQL, or seed files.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LinkButton href="/admin/games"><Plus className="h-4 w-4" /> Add Game</LinkButton>
          <LinkButton href="/admin/quests" variant="secondary"><Plus className="h-4 w-4" /> Add Quest</LinkButton>
          <LinkButton href="/admin/npcs" variant="secondary"><Plus className="h-4 w-4" /> Add NPC</LinkButton>
          <LinkButton href="/admin/import" variant="secondary"><Upload className="h-4 w-4" /> Import JSON</LinkButton>
        </div>
      </div>
      {notice && <div className="mb-4"><Notice>{notice}</Notice></div>}
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Total games" value={content.games.length} />
        <Stat label="Total quests" value={content.quests.length} />
        <Stat label="Total NPCs" value={content.npcs.length} />
        <Stat label="Total users" value={1} />
      </div>
      <Card className="mt-6">
        <h2 className="text-xl font-bold">Demo dataset</h2>
        <p className="mt-2 text-slate-600">The default content includes 3 games, 20 generated NPCs, and 50 generated quests plus hand-authored examples.</p>
        <Button className="mt-4" variant="secondary" onClick={() => { resetContent(); setNotice("Demo content reset to the generated seed dataset."); }}>
          Reset demo content
        </Button>
      </Card>
    </AdminLayout>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <div className="text-3xl font-bold">{value}</div>
      <div className="mt-1 text-sm font-semibold text-slate-600">{label}</div>
    </Card>
  );
}
