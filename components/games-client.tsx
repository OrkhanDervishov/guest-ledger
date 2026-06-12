"use client";

import Image from "next/image";
import { CalendarDays } from "lucide-react";
import { useEffect, useState } from "react";
import { getContent, type ContentState } from "@/lib/content-store";
import { Badge, Card, LinkButton } from "@/components/ui";

export function GamesClient() {
  const [content, setContent] = useState<ContentState>(() => ({ games: [], npcs: [], quests: [] }));

  useEffect(() => {
    const sync = () => setContent(getContent());
    sync();
    window.addEventListener("content-change", sync);
    return () => window.removeEventListener("content-change", sync);
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Games</h1>
        <p className="mt-2 text-slate-600">Choose a game to browse its quests, NPCs, and chain dependencies.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {content.games.map((game) => (
          <Card key={game.id} className="overflow-hidden p-0">
            <div className="relative h-44 bg-slate-200">
              {game.coverImage ? <Image src={game.coverImage} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" /> : null}
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{game.name}</h2>
                  <p className="mt-1 text-sm text-slate-600">{game.description}</p>
                </div>
                <Badge>{game.genre}</Badge>
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays className="h-4 w-4" />
                {new Date(game.releaseDate).toLocaleDateString()}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-semibold">{content.quests.filter((quest) => quest.gameId === game.id).length} quests</span>
                <LinkButton href={`/quests?game=${game.id}`} variant="secondary">
                  View quests
                </LinkButton>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
