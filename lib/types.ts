export type QuestStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
export type UserRole = "USER" | "ADMIN";

export type Game = {
  id: string;
  developerId?: string;
  name: string;
  description: string;
  coverImage: string;
  genre: string;
  releaseDate: string;
};

export type Npc = {
  id: string;
  gameId: string;
  name: string;
  description: string;
  image: string;
  mapName: string;
  coordinatesX: number;
  coordinatesY: number;
};

export type Quest = {
  id: string;
  gameId: string;
  internalId?: string;
  externalId?: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  levelRequirement: number;
  rewards: string[];
  context: string;
  purpose?: string;
  notes?: string;
  objectives: string[];
  requiredAmount?: number;
  progressUnit?: string;
  giverNpcId?: string;
  finisherNpcId?: string;
  prerequisiteIds: string[];
  previousQuestIds?: string[];
  nextQuestIds: string[];
  draft?: boolean;
  deletedAt?: string;
};

export type Developer = {
  id: string;
  name: string;
  email: string;
  website?: string;
  createdAt: string;
};

export type ApiKeyRecord = {
  id: string;
  developerId: string;
  name: string;
  apiKeyHash: string;
  createdAt: string;
  lastUsedAt?: string;
  active: boolean;
};

export type Webhook = {
  id: string;
  developerId: string;
  url: string;
  events: string[];
  active: boolean;
  createdAt: string;
};

export type AuditLog = {
  id: string;
  developerId: string;
  apiKeyId: string;
  endpoint: string;
  action: string;
  timestamp: string;
  ipAddress: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
};

export type UserQuestState = {
  questId: string;
  status: QuestStatus;
  required: number;
  done: number;
  completedAt?: string;
  updatedAt: string;
};
