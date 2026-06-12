"use client";

import { baseGames, baseNpcs, baseQuests } from "@/lib/data";
import type { Game, Npc, Quest } from "@/lib/types";

const CONTENT_KEY = "quest-platform-admin-content";

export type ContentState = {
  games: Game[];
  npcs: Npc[];
  quests: Quest[];
};

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || `item-${Date.now()}`;
}

export function getContent(): ContentState {
  if (typeof window === "undefined") {
    return { games: baseGames, npcs: baseNpcs, quests: baseQuests };
  }

  const raw = window.localStorage.getItem(CONTENT_KEY);
  if (!raw) {
    return { games: baseGames, npcs: baseNpcs, quests: baseQuests };
  }

  const stored = JSON.parse(raw) as Partial<ContentState>;
  return {
    games: stored.games?.length ? stored.games : baseGames,
    npcs: stored.npcs?.length ? stored.npcs : baseNpcs,
    quests: stored.quests?.length ? stored.quests : baseQuests
  };
}

export function saveContent(content: ContentState) {
  window.localStorage.setItem(CONTENT_KEY, JSON.stringify(content));
  window.dispatchEvent(new Event("content-change"));
}

export function resetContent() {
  saveContent({ games: baseGames, npcs: baseNpcs, quests: baseQuests });
}

export function useContentSnapshot(setter: (content: ContentState) => void) {
  const sync = () => setter(getContent());
  sync();
  window.addEventListener("content-change", sync);
  return () => window.removeEventListener("content-change", sync);
}

export function importDemoPayload(current: ContentState, payload: unknown): ContentState {
  const data = payload as {
    game?: string | Partial<Game>;
    npcs?: Partial<Npc>[];
    quests?: Array<Partial<Quest> & { npcs?: Partial<Npc>[] }>;
  };
  const next: ContentState = {
    games: [...current.games],
    npcs: [...current.npcs],
    quests: [...current.quests]
  };

  const gameName = typeof data.game === "string" ? data.game : data.game?.name || "Imported Game";
  let game = next.games.find((item) => item.name.toLowerCase() === gameName.toLowerCase());
  if (!game) {
    game = {
      id: slugify(gameName),
      name: gameName,
      description: typeof data.game === "object" ? data.game.description || "Imported demo game." : "Imported demo game.",
      coverImage: typeof data.game === "object" ? data.game.coverImage || "" : "",
      genre: typeof data.game === "object" ? data.game.genre || "RPG" : "RPG",
      releaseDate: typeof data.game === "object" ? data.game.releaseDate || new Date().toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
    };
    next.games.push(game);
  }

  const incomingNpcs = [...(data.npcs ?? []), ...(data.quests ?? []).flatMap((quest) => quest.npcs ?? [])];
  for (const npc of incomingNpcs) {
    if (!npc.name) continue;
    const exists = next.npcs.find((item) => item.gameId === game!.id && item.name.toLowerCase() === npc.name!.toLowerCase());
    if (!exists) {
      next.npcs.push({
        id: npc.id || slugify(`${game.id}-${npc.name}`),
        gameId: game.id,
        name: npc.name,
        description: npc.description || "Imported NPC.",
        image: npc.image || "",
        mapName: npc.mapName || "Unknown Map",
        coordinatesX: Number(npc.coordinatesX ?? 0),
        coordinatesY: Number(npc.coordinatesY ?? 0)
      });
    }
  }

  for (const quest of data.quests ?? []) {
    if (!quest.title) continue;
    const exists = next.quests.find((item) => item.gameId === game!.id && item.title.toLowerCase() === quest.title!.toLowerCase());
    if (exists) continue;
    next.quests.push({
      id: quest.id || slugify(`${game.id}-${quest.title}`),
      gameId: game.id,
      title: quest.title,
      shortDescription: quest.shortDescription || "Imported quest.",
      fullDescription: quest.fullDescription || quest.shortDescription || "Imported quest.",
      levelRequirement: Number(quest.levelRequirement ?? 1),
      rewards: quest.rewards ?? [],
      context: quest.context || "Imported story context.",
      purpose: quest.purpose || "",
      notes: quest.notes || "",
      objectives: quest.objectives ?? [],
      requiredAmount: quest.requiredAmount,
      progressUnit: quest.progressUnit,
      giverNpcId: quest.giverNpcId,
      finisherNpcId: quest.finisherNpcId,
      prerequisiteIds: quest.prerequisiteIds ?? [],
      previousQuestIds: quest.previousQuestIds ?? [],
      nextQuestIds: quest.nextQuestIds ?? []
    });
  }

  return next;
}
