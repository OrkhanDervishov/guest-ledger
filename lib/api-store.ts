import { createHash, randomBytes, randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { baseGames, baseNpcs, baseQuests } from "@/lib/data";
import type { ApiKeyRecord, AuditLog, Developer, Game, Npc, Quest, Webhook } from "@/lib/types";

type ApiStore = {
  developers: Developer[];
  apiKeys: ApiKeyRecord[];
  games: Game[];
  npcs: Npc[];
  quests: Quest[];
  webhooks: Webhook[];
  auditLogs: AuditLog[];
  rateLimits: Map<string, { count: number; resetAt: number }>;
  webhookDeliveries: Array<{ event: string; webhookId: string; payload: unknown; queuedAt: string }>;
};

export type ApiContext = {
  developer: Developer;
  apiKey: ApiKeyRecord;
  isAdmin: boolean;
};

const DEMO_KEY_HASH = hashApiKey("dev_demo_key_123");
const ADMIN_KEY_HASH = hashApiKey("admin_demo_key_123");

const globalStore = globalThis as unknown as { questApiStore?: ApiStore };

export const apiStore: ApiStore = globalStore.questApiStore ?? {
  developers: [
    {
      id: "dev-demo",
      name: "Demo Developer",
      email: "developer@example.com",
      website: "https://example.com",
      createdAt: new Date().toISOString()
    },
    {
      id: "dev-admin",
      name: "Platform Admin",
      email: "admin@example.com",
      website: "https://quest-ledger.local",
      createdAt: new Date().toISOString()
    }
  ],
  apiKeys: [
    {
      id: "key-demo",
      developerId: "dev-demo",
      name: "Demo API Key",
      apiKeyHash: DEMO_KEY_HASH,
      createdAt: new Date().toISOString(),
      active: true
    },
    {
      id: "key-admin",
      developerId: "dev-admin",
      name: "Admin API Key",
      apiKeyHash: ADMIN_KEY_HASH,
      createdAt: new Date().toISOString(),
      active: true
    }
  ],
  games: baseGames.map((game) => ({ ...game, developerId: "dev-demo" })),
  npcs: [...baseNpcs],
  quests: baseQuests.map((quest) => ({
    ...quest,
    internalId: quest.internalId ?? quest.id,
    externalId: quest.externalId ?? quest.id
  })),
  webhooks: [],
  auditLogs: [],
  rateLimits: new Map(),
  webhookDeliveries: []
};

globalStore.questApiStore = apiStore;

export function hashApiKey(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function generateApiKey() {
  return `qk_${randomBytes(32).toString("hex")}`;
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ success: false, error: message, details }, { status });
}

export function createdId(prefix: string) {
  return `${prefix}_${randomUUID()}`;
}

export function getIpAddress(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

export function authenticateRequest(request: NextRequest): ApiContext | NextResponse {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length).trim() : "";
  if (!token) return jsonError("Missing bearer API key.", 401);

  const hashed = hashApiKey(token);
  const apiKey = apiStore.apiKeys.find((key) => key.apiKeyHash === hashed && key.active);
  if (!apiKey) return jsonError("Invalid or revoked API key.", 401);

  const limit = checkRateLimit(apiKey.id);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: "Too Many Requests", resetAt: new Date(limit.resetAt).toISOString() },
      { status: 429, headers: { "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000)) } }
    );
  }

  const developer = apiStore.developers.find((item) => item.id === apiKey.developerId);
  if (!developer) return jsonError("API key developer does not exist.", 401);

  apiKey.lastUsedAt = new Date().toISOString();
  return {
    developer,
    apiKey,
    isAdmin: developer.email.toLowerCase().includes("admin")
  };
}

function checkRateLimit(apiKeyId: string) {
  const now = Date.now();
  const current = apiStore.rateLimits.get(apiKeyId);
  if (!current || current.resetAt <= now) {
    const next = { count: 1, resetAt: now + 60_000 };
    apiStore.rateLimits.set(apiKeyId, next);
    return { allowed: true, resetAt: next.resetAt };
  }
  if (current.count >= 100) return { allowed: false, resetAt: current.resetAt };
  current.count += 1;
  return { allowed: true, resetAt: current.resetAt };
}

export function canManageGame(context: ApiContext, gameId: string) {
  const game = apiStore.games.find((item) => item.id === gameId);
  return Boolean(game && (context.isAdmin || game.developerId === context.developer.id));
}

export function requireOwnedQuest(context: ApiContext, questIdOrExternalId: string) {
  const quest = apiStore.quests.find((item) => item.id === questIdOrExternalId || item.externalId === questIdOrExternalId);
  if (!quest || quest.deletedAt) return undefined;
  return canManageGame(context, quest.gameId) ? quest : undefined;
}

export function audit(request: NextRequest, context: ApiContext, action: string) {
  apiStore.auditLogs.push({
    id: createdId("audit"),
    developerId: context.developer.id,
    apiKeyId: context.apiKey.id,
    endpoint: request.nextUrl.pathname,
    action,
    timestamp: new Date().toISOString(),
    ipAddress: getIpAddress(request)
  });
}

export function emitWebhook(developerId: string, event: "quest.created" | "quest.updated" | "quest.deleted", questId: string) {
  const payload = { event, questId, timestamp: new Date().toISOString() };
  for (const webhook of apiStore.webhooks.filter((item) => item.developerId === developerId && item.active && item.events.includes(event))) {
    apiStore.webhookDeliveries.push({ event, webhookId: webhook.id, payload, queuedAt: new Date().toISOString() });
  }
}

export function compactQuest(quest: Quest) {
  return {
    id: quest.id,
    internalId: quest.internalId,
    externalId: quest.externalId,
    gameId: quest.gameId,
    title: quest.title,
    shortDescription: quest.shortDescription,
    fullDescription: quest.fullDescription,
    levelRequirement: quest.levelRequirement,
    rewards: quest.rewards,
    objectives: quest.objectives,
    giverNpcId: quest.giverNpcId,
    finisherNpcId: quest.finisherNpcId,
    required: quest.requiredAmount,
    unit: quest.progressUnit,
    prerequisiteIds: quest.prerequisiteIds,
    previousQuestIds: quest.previousQuestIds ?? [],
    nextQuestIds: quest.nextQuestIds,
    deletedAt: quest.deletedAt
  };
}
