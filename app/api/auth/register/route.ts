import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8)
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid registration payload" }, { status: 400 });
  }

  return NextResponse.json({
    user: {
      id: "api-demo-user",
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.email.toLowerCase().includes("admin") ? "ADMIN" : "USER"
    },
    token: "demo-jwt-token"
  });
}
