"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, MapPin, Save, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getContent, type ContentState } from "@/lib/content-store";
import type { QuestStatus, UserQuestState } from "@/lib/types";
import { getQuestStates, saveQuestState } from "@/lib/storage";
import { Badge, Button, Card, LinkButton, ProgressBar } from "@/components/ui";
import { clampProgress, statusLabel } from "@/lib/utils";

export function QuestDetail({ questId }: { questId: string }) {
  const [content, setContent] = useState<ContentState>(() => ({ games: [], npcs: [], quests: [] }));
  const quest = content.quests.find((item) => item.id === questId);
  const [states, setStates] = useState<Record<string, UserQuestState>>({});
  const current = quest ? states[quest.id] : undefined;
  const [status, setStatus] = useState<QuestStatus>(current?.status ?? "NOT_STARTED");
  const [done, setDone] = useState(current?.done ?? 0);
  const required = current?.required || quest?.requiredAmount || 0;
  const giver = content.npcs.find((npc) => npc.id === quest?.giverNpcId);
  const finisher = content.npcs.find((npc) => npc.id === quest?.finisherNpcId);
  const game = content.games.find((item) => item.id === quest?.gameId);
  const prerequisites = useMemo(
    () => quest?.prerequisiteIds.map((id) => content.quests.find((item) => item.id === id)).filter(Boolean) ?? [],
    [content.quests, quest]
  );
  const previous = quest ? content.quests.filter((item) => item.nextQuestIds.includes(quest.id) || quest.previousQuestIds?.includes(item.id)) : [];
  const next = quest?.nextQuestIds.map((id) => content.quests.find((item) => item.id === id)).filter(Boolean) ?? [];
  const percent = required > 0 ? Math.round((done / required) * 100) : 0;

  useEffect(() => {
    const syncContent = () => setContent(getContent());
    syncContent();
    window.addEventListener("content-change", syncContent);
    return () => window.removeEventListener("content-change", syncContent);
  }, []);

  useEffect(() => {
    if (!quest) return;
    const sync = () => {
      const nextStates = getQuestStates();
      setStates(nextStates);
      const nextCurrent = nextStates[quest.id];
      setStatus(nextCurrent?.status ?? "NOT_STARTED");
      setDone(nextCurrent?.done ?? 0);
    };
    sync();
    window.addEventListener("quest-state-change", sync);
    return () => window.removeEventListener("quest-state-change", sync);
  }, [quest]);

  const missing = useMemo(() => prerequisites.filter((item) => item && states[item.id]?.status !== "COMPLETED"), [prerequisites, states]);

  function save(statusOverride = status) {
    if (!quest) return;
    const nextDone = statusOverride === "COMPLETED" && required > 0 ? required : clampProgress(done, required || done);
    saveQuestState(quest.id, {
      status: statusOverride,
      required,
      done: nextDone,
      completedAt: statusOverride === "COMPLETED" ? new Date().toISOString() : undefined
    });
  }

  if (!quest) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Card>
          <h1 className="text-2xl font-bold">Quest not found</h1>
          <p className="mt-2 text-slate-600">This quest may have been deleted from admin content.</p>
          <LinkButton href="/quests" variant="secondary">Back to quests</LinkButton>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <LinkButton href="/quests" variant="secondary">All quests</LinkButton>
        <Badge>{game?.name}</Badge>
        <Badge tone={status === "COMPLETED" ? "good" : status === "IN_PROGRESS" ? "warn" : "neutral"}>{statusLabel(status)}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Card>
            <h1 className="text-3xl font-bold">{quest.title}</h1>
            <p className="mt-3 text-lg text-slate-600">{quest.fullDescription}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge>Level {quest.levelRequirement}</Badge>
              {quest.rewards.map((reward) => <Badge key={reward}>{reward}</Badge>)}
            </div>
          </Card>

          <Card>
            <h2 className="text-xl font-bold">Story Context</h2>
            <p className="mt-2 text-slate-600">{quest.context}</p>
            {quest.purpose && <p className="mt-3 text-sm font-semibold text-slate-700">Purpose: {quest.purpose}</p>}
            {quest.notes && <p className="mt-2 text-sm text-slate-500">Notes: {quest.notes}</p>}
          </Card>

          <Card>
            <h2 className="text-xl font-bold">Requirements</h2>
            <div className="mt-3 space-y-2">
              {prerequisites.length === 0 && <p className="text-slate-600">No prerequisite quests.</p>}
              {prerequisites.map((item) => {
                const complete = item && states[item.id]?.status === "COMPLETED";
                return (
                  <Link key={item!.id} href={`/quests/${item!.id}`} className="flex items-center justify-between rounded-md border border-line p-3 hover:bg-panel">
                    <span className="font-semibold">{item!.title}</span>
                    <span className={complete ? "text-success" : "text-red-600"}>{complete ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}</span>
                  </Link>
                );
              })}
            </div>
            {missing.length > 0 && <p className="mt-3 text-sm font-semibold text-red-600">Missing: {missing.map((item) => item!.title).join(", ")}</p>}
          </Card>

          <Card>
            <h2 className="text-xl font-bold">Objectives</h2>
            <ul className="mt-3 space-y-2">
              {quest.objectives.map((objective) => (
                <li key={objective} className="rounded-md bg-panel px-3 py-2 text-sm font-medium">{objective}</li>
              ))}
            </ul>
          </Card>

          <Card>
            <h2 className="text-xl font-bold">Quest Chain</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <ChainList title="Previous quests" items={previous} />
              <ChainList title="Next quests" items={next} />
            </div>
          </Card>
        </div>

        <aside className="space-y-5">
          <Card>
            <h2 className="text-xl font-bold">User Status</h2>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(["NOT_STARTED", "IN_PROGRESS", "COMPLETED"] as QuestStatus[]).map((item) => (
                <button
                  key={item}
                  onClick={() => setStatus(item)}
                  className={`min-h-12 rounded-md border px-2 text-xs font-bold ${status === item ? "border-brand bg-blue-50 text-brand" : "border-line bg-white"}`}
                >
                  {statusLabel(item)}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <div className="mb-2 flex justify-between text-sm font-semibold">
                <span>Progress</span>
                <span>{percent}%</span>
              </div>
              <ProgressBar value={percent} />
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="block text-sm font-semibold">
                  Required
                  <input value={required} readOnly className="mt-1 h-10 w-full rounded-md border border-line bg-panel px-3" />
                </label>
                <label className="block text-sm font-semibold">
                  Done
                  <input type="number" min={0} max={required || undefined} value={done} onChange={(event) => setDone(Number(event.target.value))} className="mt-1 h-10 w-full rounded-md border border-line px-3" />
                </label>
              </div>
              <p className="mt-2 text-sm text-slate-600">Remaining: {Math.max((required || 0) - done, 0)} {quest.progressUnit ?? ""}</p>
              <div className="mt-4 flex gap-2">
                <Button onClick={() => save()} className="flex-1"><Save className="h-4 w-4" /> Save</Button>
                <Button variant="secondary" onClick={() => save("COMPLETED")}>Complete</Button>
              </div>
            </div>
          </Card>

          <NpcPanel title="Quest Giver" npc={giver} />
          <NpcPanel title="Quest Finisher" npc={finisher} />
        </aside>
      </div>
    </div>
  );
}

function ChainList({ title, items }: { title: string; items: Array<{ id: string; title: string } | undefined> }) {
  return (
    <div>
      <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">{title}</h3>
      <div className="mt-2 space-y-2">
        {items.length === 0 && <p className="text-sm text-slate-500">None</p>}
        {items.map((quest) => quest && (
          <Link key={quest.id} href={`/quests/${quest.id}`} className="block rounded-md border border-line p-3 text-sm font-semibold hover:bg-panel">
            {quest.title}
          </Link>
        ))}
      </div>
    </div>
  );
}

function NpcPanel({ title, npc }: { title: string; npc?: { name: string; description: string; image: string; mapName: string; coordinatesX: number; coordinatesY: number } }) {
  if (!npc) return null;
  return (
    <Card>
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-3 flex gap-3">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-panel">
          <Image src={npc.image} alt="" fill sizes="80px" className="object-cover" />
        </div>
        <div>
          <h3 className="font-bold">{npc.name}</h3>
          <p className="text-sm text-slate-600">{npc.description}</p>
        </div>
      </div>
      <div className="mt-3 rounded-md bg-panel p-3 text-sm">
        <div className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-brand" /> {npc.mapName}</div>
        <div className="mt-1 text-slate-600">Coordinates: {npc.coordinatesX}, {npc.coordinatesY}</div>
      </div>
    </Card>
  );
}
