import { requireUserId } from "@/lib/auth-user";
import { getSql, isNeonConfigured } from "@/lib/db";
import { asQaMessages, type QaChatMessage } from "@/lib/qa-messages";

const MESSAGE_CAP = 50;

function publicError(error: unknown): string {
  if (!isNeonConfigured()) {
    return "Neon is not configured. Set DATABASE_URL on Vercel, then redeploy.";
  }
  if (error instanceof Error && error.message) return error.message;
  return "Could not load the saved chat.";
}

export async function getQaMessages(): Promise<{
  messages: QaChatMessage[];
  error: string | null;
}> {
  try {
    const { userId, error: authError } = await requireUserId();
    if (!userId) return { messages: [], error: authError };
    const sql = await getSql();
    const rows = (await sql`
      select payload from public.user_qa_threads
      where user_id = ${userId}
      limit 1
    `) as Array<{ payload: unknown }>;
    const payload = rows[0]?.payload;
    const messages =
      payload && typeof payload === "object" && !Array.isArray(payload)
        ? asQaMessages((payload as { messages?: unknown }).messages)
        : asQaMessages(payload);
    return { messages, error: null };
  } catch (error) {
    return { messages: [], error: publicError(error) };
  }
}

export async function saveQaMessages(
  messages: QaChatMessage[],
): Promise<{ error: string | null }> {
  try {
    const { userId, error: authError } = await requireUserId();
    if (!userId) return { error: authError };
    const sql = await getSql();
    const trimmed = messages.slice(-MESSAGE_CAP);
    await sql`
      insert into public.user_qa_threads (user_id, payload, updated_at)
      values (${userId}, ${JSON.stringify({ messages: trimmed })}::jsonb, now())
      on conflict (user_id) do update set
        payload = excluded.payload,
        updated_at = now()
    `;
    return { error: null };
  } catch (error) {
    return { error: publicError(error) };
  }
}
