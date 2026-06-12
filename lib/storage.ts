"use client";

import type { User, UserQuestState, QuestStatus } from "@/lib/types";

const USER_KEY = "quest-platform-user";
const QUESTS_KEY = "quest-platform-quest-state";

export function getStoredUser(): User | null {
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  const user = JSON.parse(raw) as User;
  return { ...user, role: user.role ?? "USER" };
}

export function storeUser(user: User | null) {
  if (!user) {
    window.localStorage.removeItem(USER_KEY);
    return;
  }
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getQuestStates(): Record<string, UserQuestState> {
  const raw = window.localStorage.getItem(QUESTS_KEY);
  return raw ? (JSON.parse(raw) as Record<string, UserQuestState>) : {};
}

export function saveQuestState(questId: string, patch: Partial<UserQuestState>) {
  const states = getQuestStates();
  const now = new Date().toISOString();
  const current = states[questId] ?? {
    questId,
    status: "NOT_STARTED" as QuestStatus,
    required: 0,
    done: 0,
    updatedAt: now
  };
  const nextStatus = patch.status ?? current.status;
  states[questId] = {
    ...current,
    ...patch,
    completedAt: nextStatus === "COMPLETED" ? patch.completedAt ?? current.completedAt ?? now : undefined,
    updatedAt: now
  };
  window.localStorage.setItem(QUESTS_KEY, JSON.stringify(states));
  window.dispatchEvent(new Event("quest-state-change"));
}
