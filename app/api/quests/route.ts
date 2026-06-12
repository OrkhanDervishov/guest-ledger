import { NextRequest, NextResponse } from "next/server";
import { baseQuests } from "@/lib/data";

export function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.toLowerCase() ?? "";
  const game = searchParams.get("game");
  const page = Number(searchParams.get("page") ?? 1);
  const pageSize = Number(searchParams.get("pageSize") ?? 20);

  const filtered = baseQuests.filter((quest) => {
    return (!game || quest.gameId === game) && (!q || [quest.title, quest.shortDescription].join(" ").toLowerCase().includes(q));
  });

  return NextResponse.json({
    data: filtered.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageSize,
    total: filtered.length
  });
}
