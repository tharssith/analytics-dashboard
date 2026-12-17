import { NextResponse } from "next/server";
import { asFilters, buildShareSnapshot } from "@/lib/share-snapshot";
import { createSharedBrief } from "@/lib/share-store";

export async function POST(request: Request) {
  let body: { filters?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const snapshot = await buildShareSnapshot(asFilters(body.filters));
  if (snapshot.error || !snapshot.model) {
    const status = snapshot.error === "Sign in required." ? 401 : 500;
    return NextResponse.json({ error: snapshot.error ?? "Could not build results." }, { status });
  }

  const saved = await createSharedBrief({
    createdAt: new Date().toISOString(),
    tiles: snapshot.tiles,
    model: snapshot.model,
  });
  if (saved.error || !saved.token) {
    const status = saved.error === "Sign in required." ? 401 : 500;
    return NextResponse.json({ error: saved.error ?? "Could not share." }, { status });
  }

  return NextResponse.json({ token: saved.token });
}
