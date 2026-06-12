"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getContent, type ContentState } from "@/lib/content-store";
import { Badge, Card } from "@/components/ui";

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [content, setContent] = useState<ContentState>(() => ({ games: [], npcs: [], quests: [] }));
  const pageSize = 8;

  useEffect(() => {
    const sync = () => setContent(getContent());
    sync();
    window.addEventListener("content-change", sync);
    return () => window.removeEventListener("content-change", sync);
  }, []);

  const results = useMemo(() => {
    const q = query.toLowerCase();
    if (!q) return [];
    return [
      ...content.quests
        .filter((quest) => [quest.title, quest.shortDescription].join(" ").toLowerCase().includes(q))
        .map((quest) => ({ id: quest.id, type: "Quest", title: quest.title, subtitle: quest.shortDescription, href: `/quests/${quest.id}` })),
      ...content.npcs
        .filter((npc) => [npc.name, npc.mapName, npc.description].join(" ").toLowerCase().includes(q))
        .map((npc) => ({ id: npc.id, type: "NPC", title: npc.name, subtitle: `${npc.mapName} (${npc.coordinatesX}, ${npc.coordinatesY})`, href: `/quests?game=${npc.gameId}` })),
      ...content.games
        .filter((game) => [game.name, game.genre, game.description].join(" ").toLowerCase().includes(q))
        .map((game) => ({ id: game.id, type: "Game", title: game.name, subtitle: game.description, href: `/quests?game=${game.id}` }))
    ];
  }, [content, query]);

  const totalPages = Math.max(1, Math.ceil(results.length / pageSize));
  const visible = results.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">Global Search</h1>
      <div className="mt-5 flex h-12 items-center rounded-md border border-line bg-white px-3 shadow-sm">
        <Search className="mr-2 h-5 w-5 text-slate-400" />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          placeholder="Search quests, NPCs, games, or maps"
          className="w-full outline-none"
        />
      </div>
      <div className="mt-5 space-y-3">
        {visible.map((result) => (
          <Link key={`${result.type}-${result.id}`} href={result.href}>
            <Card className="transition hover:border-brand">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">{result.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{result.subtitle}</p>
                </div>
                <Badge>{result.type}</Badge>
              </div>
            </Card>
          </Link>
        ))}
        {query && results.length === 0 && <Card>No results found.</Card>}
      </div>
      {results.length > pageSize && (
        <div className="mt-5 flex items-center justify-between">
          <button disabled={page === 1} onClick={() => setPage((value) => value - 1)} className="rounded-md border border-line bg-white px-4 py-2 font-semibold disabled:opacity-50">
            Previous
          </button>
          <span className="text-sm font-semibold">Page {page} of {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage((value) => value + 1)} className="rounded-md border border-line bg-white px-4 py-2 font-semibold disabled:opacity-50">
            Next
          </button>
        </div>
      )}
    </div>
  );
}
