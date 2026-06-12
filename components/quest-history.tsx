"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { getContent, type ContentState } from "@/lib/content-store";
import type { UserQuestState } from "@/lib/types";
import { getQuestStates } from "@/lib/storage";
import { Badge, Card, ProgressBar } from "@/components/ui";

export function QuestHistory() {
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

  const entries = Object.values(states).map((state) => ({ state, quest: content.quests.find((quest) => quest.id === state.questId) })).filter((entry) => entry.quest);
  const completed = entries.filter((entry) => entry.state.status === "COMPLETED");
  const active = entries.filter((entry) => entry.state.status === "IN_PROGRESS");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">Quest History</h1>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <HistoryColumn title="Completed Quests" entries={completed} content={content} />
        <HistoryColumn title="Active Quests" entries={active} content={content} />
      </div>
    </div>
  );
}

function HistoryColumn({ title, entries, content }: { title: string; entries: { state: UserQuestState; quest: ContentState["quests"][number] | undefined }[]; content: ContentState }) {
  return (
    <Card>
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-4 space-y-3">
        {entries.length === 0 && <p className="text-slate-600">No quests yet.</p>}
        {entries.map(({ state, quest }) => {
          if (!quest) return null;
          const game = content.games.find((item) => item.id === quest.gameId);
          const percent = state.required > 0 ? Math.round((state.done / state.required) * 100) : 0;
          return (
            <Link key={state.questId} href={`/quests/${state.questId}`} className="block rounded-md border border-line p-3 hover:bg-panel">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold">{quest.title}</h3>
                  <p className="text-sm text-slate-600">{game?.name}</p>
                </div>
                <Badge>{state.status === "COMPLETED" && state.completedAt ? new Date(state.completedAt).toLocaleDateString() : `${formatDistanceToNow(new Date(state.updatedAt))} ago`}</Badge>
              </div>
              {state.status === "IN_PROGRESS" && (
                <div className="mt-3">
                  <div className="mb-2 flex justify-between text-sm font-semibold">
                    <span>{state.done}/{state.required}</span>
                    <span>{percent}%</span>
                  </div>
                  <ProgressBar value={percent} />
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
