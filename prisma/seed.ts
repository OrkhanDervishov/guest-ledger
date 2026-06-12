import { PrismaClient } from "@prisma/client";
import { baseGames, baseNpcs, baseQuests } from "../lib/data";

const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: { role: "ADMIN" },
    create: {
      email: "admin@example.com",
      name: "Demo Admin",
      passwordHash: "demo-password-hash",
      role: "ADMIN"
    }
  });

  for (const game of baseGames) {
    await prisma.game.upsert({
      where: { name: game.name },
      update: {
        description: game.description,
        coverImage: game.coverImage,
        genre: game.genre,
        releaseDate: new Date(game.releaseDate)
      },
      create: {
        id: game.id,
        name: game.name,
        description: game.description,
        coverImage: game.coverImage,
        genre: game.genre,
        releaseDate: new Date(game.releaseDate)
      }
    });
  }

  for (const npc of baseNpcs) {
    await prisma.npc.upsert({
      where: { id: npc.id },
      update: {
        name: npc.name,
        description: npc.description,
        image: npc.image,
        mapName: npc.mapName,
        coordinatesX: npc.coordinatesX,
        coordinatesY: npc.coordinatesY
      },
      create: {
        id: npc.id,
        gameId: npc.gameId,
        name: npc.name,
        description: npc.description,
        image: npc.image,
        mapName: npc.mapName,
        coordinatesX: npc.coordinatesX,
        coordinatesY: npc.coordinatesY
      }
    });
  }

  for (const quest of baseQuests) {
    await prisma.quest.upsert({
      where: { id: quest.id },
      update: {
        title: quest.title,
        shortDescription: quest.shortDescription,
        fullDescription: quest.fullDescription,
        levelRequirement: quest.levelRequirement,
        rewards: quest.rewards,
        context: quest.context,
        purpose: quest.purpose,
        notes: quest.notes,
        requiredAmount: quest.requiredAmount,
        progressUnit: quest.progressUnit,
        draft: quest.draft ?? false,
        giverNpcId: quest.giverNpcId,
        finisherNpcId: quest.finisherNpcId
      },
      create: {
        id: quest.id,
        gameId: quest.gameId,
        title: quest.title,
        shortDescription: quest.shortDescription,
        fullDescription: quest.fullDescription,
        levelRequirement: quest.levelRequirement,
        rewards: quest.rewards,
        context: quest.context,
        purpose: quest.purpose,
        notes: quest.notes,
        requiredAmount: quest.requiredAmount,
        progressUnit: quest.progressUnit,
        draft: quest.draft ?? false,
        giverNpcId: quest.giverNpcId,
        finisherNpcId: quest.finisherNpcId
      }
    });

    await prisma.questObjective.deleteMany({ where: { questId: quest.id } });
    await prisma.questObjective.createMany({
      data: quest.objectives.map((text, position) => ({ questId: quest.id, text, position }))
    });
  }

  for (const quest of baseQuests) {
    for (const prerequisiteId of quest.prerequisiteIds) {
      await prisma.questPrerequisite.upsert({
        where: { questId_prerequisiteId: { questId: quest.id, prerequisiteId } },
        update: {},
        create: { questId: quest.id, prerequisiteId }
      });
    }

    for (const nextQuestId of quest.nextQuestIds) {
      await prisma.questChain.upsert({
        where: { previousQuestId_nextQuestId: { previousQuestId: quest.id, nextQuestId } },
        update: {},
        create: { previousQuestId: quest.id, nextQuestId }
      });
    }
  }
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
