"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Filter, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getContent, type ContentState } from "@/lib/content-store";
import type { QuestStatus, UserQuestState } from "@/lib/types";
import { getQuestStates } from "@/lib/storage";
import { Badge, Card, ProgressBar } from "@/components/ui";
import { statusLabel } from "@/lib/utils";

export function QuestBrowser() {
  const params = useSearchParams();
  const initialGame = params.get("game") ?? "all";
  const [query, setQuery] = useState("");
  const [gameId, setGameId] = useState(initialGame);
  const [status, setStatus] = useState<QuestStatus | "ALL">("ALL");
  const [prereq, setPrereq] = useState<"ALL" | "COMPLETE" | "MISSING">("ALL");
  const [maxLevel, setMaxLevel] = useState(99);
  const [states, setStates] = useState<Record<string, UserQuestState>>({});
  const [content, setContent] = useState<ContentState>(() => ({ games: [], npcs: [], quests: [] }));

  useEffect(() => {
    const sync = () => setStates(getQuestStates());
    sync();
    window.addEventListener("quest-state-change", sync);
    return () => window.removeEventListener("quest-state-change", sync);
  }, []);

  useEffect(() => {
    const sync = () => setContent(getContent());
    sync();
    window.addEventListener("content-change", sync);
    return () => window.removeEventListener("content-change", sync);
  }, []);

  const filtered = useMemo(() => {
    return content.quests.filter((quest) => {
      const userState = states[quest.id];
      const questStatus = userState?.status ?? "NOT_STARTED";
      const prerequisitesComplete = quest.prerequisiteIds.every((id) => states[id]?.status === "COMPLETED");
      const matchesQuery = [quest.title, quest.shortDescription, content.games.find((game) => game.id === quest.gameId)?.name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase());

      return (
        matchesQuery &&
        (gameId === "all" || quest.gameId === gameId) &&
        quest.levelRequirement <= maxLevel &&
        (status === "ALL" || questStatus === status) &&
        (prereq === "ALL" || (prereq === "COMPLETE" ? prerequisitesComplete : !prerequisitesComplete && quest.prerequisiteIds.length > 0))
      );
    });
  }, [content, gameId, maxLevel, prereq, query, states, status]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-bold">Quest Database</h1>
          <p className="mt-2 text-slate-600">Browse quests with prerequisites, NPC locations, objectives, and personal tracking state.</p>
        </div>
        <div className="flex items-center gap-2 rounded-md bg-white px-3 py-2 shadow-sm ring-1 ring-line">
          <Search className="h-4 w-4 text-slate-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search quests" className="w-56 outline-none" />
        </div>
      </div>

      <Card className="mb-5">
        <div className="mb-3 flex items-center gap-2 font-semibold">
          <Filter className="h-4 w-4 text-brand" />
          Filters
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          <select value={gameId} onChange={(event) => setGameId(event.target.value)} className="h-10 rounded-md border border-line px-3">
            <option value="all">All games</option>
            {content.games.map((game) => (
              <option key={game.id} value={game.id}>
                {game.name}
              </option>
            ))}
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value as QuestStatus | "ALL")} className="h-10 rounded-md border border-line px-3">
            <option value="ALL">All statuses</option>
            <option value="NOT_STARTED">Not Started</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <select value={prereq} onChange={(event) => setPrereq(event.target.value as "ALL" | "COMPLETE" | "MISSING")} className="h-10 rounded-md border border-line px-3">
            <option value="ALL">All prerequisites</option>
            <option value="COMPLETE">Prerequisite completed</option>
            <option value="MISSING">Prerequisite missing</option>
          </select>
          <label className="flex items-center gap-3 text-sm font-semibold">
            Level
            <input type="range" min={1} max={60} value={maxLevel} onChange={(event) => setMaxLevel(Number(event.target.value))} className="w-full" />
            <span className="w-8">{maxLevel}</span>
          </label>
        </div>
      </Card>

      <div className="grid gap-4">
        {filtered.map((quest) => {
          const state = states[quest.id];
          const required = state?.required || quest.requiredAmount || 0;
          const done = state?.done || 0;
          const percent = required > 0 ? Math.round((done / required) * 100) : 0;
          const prerequisitesComplete = quest.prerequisiteIds.every((id) => states[id]?.status === "COMPLETED");

          return (
            <Link key={quest.id} href={`/quests/${quest.id}`} className="block">
              <Card className="transition hover:border-brand hover:shadow-md">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold">{quest.title}</h2>
                      <Badge>{content.games.find((game) => game.id === quest.gameId)?.name}</Badge>
                      <Badge tone={state?.status === "COMPLETED" ? "good" : state?.status === "IN_PROGRESS" ? "warn" : "neutral"}>
                        {statusLabel(state?.status ?? "NOT_STARTED")}
                      </Badge>
                    </div>
                    <p className="mt-2 text-slate-600">{quest.shortDescription}</p>
                    <p className="mt-2 text-sm text-slate-500">Level {quest.levelRequirement}</p>
                  </div>
                  <div className="w-full md:w-64">
                    <div className="mb-2 flex justify-between text-sm font-semibold">
                      <span>{required ? `${done}/${required}` : "No counter"}</span>
                      <span>{percent}%</span>
                    </div>
                    <ProgressBar value={percent} />
                    <p className="mt-2 text-xs font-semibold text-slate-500">
                      {quest.prerequisiteIds.length === 0 ? "No prerequisites" : prerequisitesComplete ? "Prerequisites complete" : "Missing prerequisites"}
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
