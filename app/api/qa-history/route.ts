import { NextResponse } from "next/server";
import { asQaMessages } from "@/lib/qa-messages";
import { getQaMessages, saveQaMessages } from "@/lib/qa-store";

export async function GET() {
  const result = await getQaMessages();
  if (result.error === "Sign in required.") {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }
  return NextResponse.json({ messages: result.messages, error: result.error });
}

export async function PUT(request: Request) {
  let body: { messages?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const messages = asQaMessages(body.messages);
  const result = await saveQaMessages(messages);
  if (result.error === "Sign in required.") {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
