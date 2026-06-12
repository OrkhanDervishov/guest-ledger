import { NextResponse } from "next/server";
import { baseNpcs, baseQuests } from "@/lib/data";

export function GET(_: Request, { params }: { params: { id: string } }) {
  const quest = baseQuests.find((item) => item.id === params.id);
  if (!quest) {
    return NextResponse.json({ error: "Quest not found" }, { status: 404 });
  }

  return NextResponse.json({
    ...quest,
    giverNpc: baseNpcs.find((npc) => npc.id === quest.giverNpcId),
    finisherNpc: baseNpcs.find((npc) => npc.id === quest.finisherNpcId),
    prerequisites: quest.prerequisiteIds.map((id) => baseQuests.find((item) => item.id === id)).filter(Boolean),
    nextQuests: quest.nextQuestIds.map((id) => baseQuests.find((item) => item.id === id)).filter(Boolean)
  });
}
