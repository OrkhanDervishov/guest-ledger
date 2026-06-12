import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  questId: z.string(),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED"]),
  required: z.number().int().min(0).default(0),
  done: z.number().int().min(0).default(0)
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid quest tracking payload" }, { status: 400 });
  }

  return NextResponse.json({
    ...parsed.data,
    completedAt: parsed.data.status === "COMPLETED" ? new Date().toISOString() : null,
    updatedAt: new Date().toISOString()
  });
}
