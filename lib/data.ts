import type { Game, Npc, Quest } from "@/lib/types";

export const games: Game[] = [
  {
    id: "metin2",
    name: "Metin2",
    description: "Classic eastern fantasy MMORPG with kingdom warfare and long quest chains.",
    coverImage: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=1200&q=80",
    genre: "MMORPG",
    releaseDate: "2004-03-01"
  },
  {
    id: "wow",
    name: "World of Warcraft",
    description: "Large-scale MMORPG with zone stories, factions, dungeons, and expansions.",
    coverImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
    genre: "MMORPG",
    releaseDate: "2004-11-23"
  },
  {
    id: "skyrim",
    name: "Skyrim",
    description: "Open-world fantasy RPG focused on exploration, guilds, and branching questlines.",
    coverImage: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
    genre: "RPG",
    releaseDate: "2011-11-11"
  }
];

export const npcs: Npc[] = [
  {
    id: "yonah",
    gameId: "metin2",
    name: "Captain Yonah",
    description: "A village guard captain trying to keep trade routes open.",
    image: "https://images.unsplash.com/photo-1566753323558-f4e0952af115?auto=format&fit=crop&w=800&q=80",
    mapName: "Yongan Village",
    coordinatesX: 412,
    coordinatesY: 238
  },
  {
    id: "seon",
    gameId: "metin2",
    name: "Scholar Seon-Pyeong",
    description: "Keeper of old kingdom records and monster migration notes.",
    image: "https://images.unsplash.com/photo-1531891437562-4301cf35b7e4?auto=format&fit=crop&w=800&q=80",
    mapName: "Joan Library",
    coordinatesX: 88,
    coordinatesY: 501
  },
  {
    id: "mira",
    gameId: "wow",
    name: "Scout Mira",
    description: "Forward scout watching enemy movement near the river pass.",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
    mapName: "Elwynn Forest",
    coordinatesX: 54.2,
    coordinatesY: 62.8
  },
  {
    id: "jorund",
    gameId: "skyrim",
    name: "Jorund Stone-Eye",
    description: "A weathered miner who knows the old roads beneath the mountain.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    mapName: "Whiterun Hold",
    coordinatesX: 31.5,
    coordinatesY: 44.1
  }
];

export const quests: Quest[] = [
  {
    id: "wolf-pelts",
    gameId: "metin2",
    title: "Wolf Pelts for the Guard",
    shortDescription: "Collect pelts from wolves threatening the village road.",
    fullDescription: "Captain Yonah needs sturdy wolf pelts to repair winter cloaks for the night watch.",
    levelRequirement: 3,
    rewards: ["1,200 Yang", "Guard Favor", "Small Health Potion x5"],
    context: "Wolves have moved closer to Yongan Village after hunters abandoned the northern trail. The guard cannot patrol safely without supplies.",
    objectives: ["Collect 100 Wolf Pelts", "Return to Captain Yonah"],
    requiredAmount: 100,
    giverNpcId: "yonah",
    finisherNpcId: "yonah",
    prerequisiteIds: [],
    nextQuestIds: ["goblin-threat"]
  },
  {
    id: "goblin-threat",
    gameId: "metin2",
    title: "Goblin Threat",
    shortDescription: "Push goblin raiders away from the eastern farms.",
    fullDescription: "Captain Yonah asks you to thin the goblin camp before farmers lose the harvest.",
    levelRequirement: 7,
    rewards: ["2,400 Yang", "Bronze Sword", "Village Reputation"],
    context: "The goblins are not attacking randomly. Seon-Pyeong suspects someone is driving them toward village food stores.",
    objectives: ["Defeat 25 Goblin Raiders", "Report the camp markings"],
    requiredAmount: 25,
    giverNpcId: "yonah",
    finisherNpcId: "seon",
    prerequisiteIds: ["wolf-pelts"],
    nextQuestIds: ["lost-sword"]
  },
  {
    id: "lost-sword",
    gameId: "metin2",
    title: "Lost Sword",
    shortDescription: "Recover a ceremonial sword from the old shrine.",
    fullDescription: "Scholar Seon-Pyeong believes the missing sword can prove who is provoking the raids.",
    levelRequirement: 10,
    rewards: ["4,000 Yang", "Scholar's Token", "Access to Dragon Hunter"],
    context: "The sword belonged to a border captain whose seal still carries legal authority in the kingdom archives.",
    objectives: ["Search the Old Shrine", "Recover the Ceremonial Sword", "Deliver it to Seon-Pyeong"],
    giverNpcId: "seon",
    finisherNpcId: "seon",
    prerequisiteIds: ["goblin-threat"],
    nextQuestIds: ["dragon-hunter"]
  },
  {
    id: "kings-request",
    gameId: "metin2",
    title: "King's Request",
    shortDescription: "Earn formal permission to hunt a corrupted dragon spawn.",
    fullDescription: "The court will only authorize the hunt after you document threats to the villages.",
    levelRequirement: 12,
    rewards: ["Royal Writ", "2 Skill Books"],
    context: "Dragon spawn are politically sensitive. A failed hunt could expose the kingdom's weakened border defenses.",
    objectives: ["Bring reports from Captain Yonah", "Bring the sword record to the court clerk"],
    giverNpcId: "seon",
    finisherNpcId: "yonah",
    prerequisiteIds: ["goblin-threat"],
    nextQuestIds: ["dragon-hunter"]
  },
  {
    id: "dragon-hunter",
    gameId: "metin2",
    title: "Dragon Hunter",
    shortDescription: "Track and defeat the corrupted dragon spawn.",
    fullDescription: "With proof and royal permission secured, follow the ash trail and stop the dragon spawn before it reaches Yongan.",
    levelRequirement: 18,
    rewards: ["Dragon Scale Charm", "15,000 Yang", "Rare Upgrade Material"],
    context: "The creature is a remnant of an older war. Its movement explains the displaced wolves and organized goblin raids.",
    objectives: ["Find the Ash Trail", "Defeat the Dragon Spawn", "Return with a Dragon Scale"],
    requiredAmount: 1,
    giverNpcId: "seon",
    finisherNpcId: "yonah",
    prerequisiteIds: ["goblin-threat", "lost-sword", "kings-request"],
    nextQuestIds: []
  },
  {
    id: "river-signals",
    gameId: "wow",
    title: "Signals by the River",
    shortDescription: "Investigate signal fires near the river pass.",
    fullDescription: "Scout Mira needs confirmation that the fires are coordinated enemy signals.",
    levelRequirement: 5,
    rewards: ["Scout's Satchel", "75 Silver"],
    context: "The river pass is a supply artery. If enemy scouts control it, nearby settlements become isolated.",
    objectives: ["Inspect 3 signal fires", "Speak with Scout Mira"],
    requiredAmount: 3,
    giverNpcId: "mira",
    finisherNpcId: "mira",
    prerequisiteIds: [],
    nextQuestIds: []
  },
  {
    id: "mine-echoes",
    gameId: "skyrim",
    title: "Echoes Below the Mine",
    shortDescription: "Follow strange sounds beneath an abandoned mine.",
    fullDescription: "Jorund Stone-Eye heard old machinery under the mountain and wants proof before sending miners back.",
    levelRequirement: 8,
    rewards: ["Nordic Pickaxe", "300 Gold", "Whiterun Hold Favor"],
    context: "The lower tunnels predate the current hold. Their machines may belong to a forgotten claim nobody wants reopened.",
    objectives: ["Enter the lower mine", "Recover 4 Dwemer cogs", "Return to Jorund"],
    requiredAmount: 4,
    giverNpcId: "jorund",
    finisherNpcId: "jorund",
    prerequisiteIds: [],
    nextQuestIds: []
  }
];

const demoGameProfiles = [
  { id: "metin2", prefix: "Empire", map: "Yongan", npc: ["Captain", "Scholar", "Blacksmith", "Scout", "Elder", "Merchant", "Hunter"] },
  { id: "wow", prefix: "Alliance", map: "Elwynn", npc: ["Marshal", "Apothecary", "Ranger", "Quartermaster", "Archivist", "Pathfinder", "Druid"] },
  { id: "skyrim", prefix: "Nord", map: "Whiterun", npc: ["Jarl's Aide", "Miner", "Companion", "Mage", "Innkeeper", "Guard", "Priest"] }
];

export const demoNpcs: Npc[] = Array.from({ length: 20 }, (_, index) => {
  const profile = demoGameProfiles[index % demoGameProfiles.length];
  const role = profile.npc[index % profile.npc.length];
  return {
    id: `demo-npc-${index + 1}`,
    gameId: profile.id,
    name: `${role} ${index + 1}`,
    description: `Demo ${role.toLowerCase()} used for populated admin and quest database demonstrations.`,
    image: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=800&q=80",
    mapName: `${profile.map} Region ${Math.floor(index / 3) + 1}`,
    coordinatesX: 20 + index * 3,
    coordinatesY: 35 + index * 2
  };
});

export const demoQuests: Quest[] = Array.from({ length: 50 }, (_, index) => {
  const game = demoGameProfiles[index % demoGameProfiles.length];
  const gameNpcs = demoNpcs.filter((npc) => npc.gameId === game.id);
  const sameGamePrevious = index > 2 ? `demo-quest-${index - 2}` : undefined;
  return {
    id: `demo-quest-${index + 1}`,
    gameId: game.id,
    title: `${game.prefix} Demo Quest ${index + 1}`,
    shortDescription: `Complete a staged objective for demo quest ${index + 1}.`,
    fullDescription: `This quest is generated seed content for demonstrations. It includes NPC links, objectives, rewards, prerequisites, and progress definitions.`,
    levelRequirement: 1 + (index % 40),
    rewards: [`${100 + index * 25} Gold`, `Demo Token ${index + 1}`],
    context: `The ${game.prefix.toLowerCase()} storyline uses this quest to show how prerequisite chains and locations work.`,
    purpose: "Demonstrate content density and quest dependency behavior.",
    notes: "Generated by the seed dataset for demo purposes.",
    objectives: [`Defeat ${5 + (index % 20)} enemies`, `Collect ${3 + (index % 12)} supplies`, "Report to the quest finisher"],
    requiredAmount: 5 + (index % 50),
    progressUnit: index % 2 === 0 ? "Kills" : "Items",
    giverNpcId: gameNpcs[index % gameNpcs.length]?.id,
    finisherNpcId: gameNpcs[(index + 1) % gameNpcs.length]?.id,
    prerequisiteIds: sameGamePrevious && index % 3 !== 0 ? [sameGamePrevious] : [],
    previousQuestIds: sameGamePrevious && index % 3 !== 0 ? [sameGamePrevious] : [],
    nextQuestIds: index + 3 < 50 ? [`demo-quest-${index + 4}`] : []
  };
});

export const baseGames = games;
export const baseNpcs = [...npcs, ...demoNpcs];
export const baseQuests = [...quests, ...demoQuests];

export function getGame(id: string) {
  return baseGames.find((game) => game.id === id);
}

export function getNpc(id?: string) {
  return baseNpcs.find((npc) => npc.id === id);
}

export function getQuest(id: string) {
  return baseQuests.find((quest) => quest.id === id);
}
