import { randomBytes } from "node:crypto";
import { requireUserId } from "@/lib/auth-user";
import { getSql, isNeonConfigured } from "@/lib/db";
import { asSharedBrief, type SharedBrief } from "@/lib/share";

const SHARE_CAP = 25;

function publicError(error: unknown): string {
  if (!isNeonConfigured()) {
    return "Neon is not configured. Set DATABASE_URL on Vercel, then redeploy.";
  }
  if (error instanceof Error && error.message) return error.message;
  return "Could not save the shared results.";
}

function makeToken(): string {
  return randomBytes(18).toString("base64url");
}

export async function createSharedBrief(
  brief: Omit<SharedBrief, "token">,
): Promise<{ token: string | null; error: string | null }> {
  try {
    const { userId, error: authError } = await requireUserId();
    if (!userId) return { token: null, error: authError };

    const sql = await getSql();
    const token = makeToken();
    const payload: SharedBrief = { ...brief, token };
    await sql`
      insert into public.shared_briefs (token, user_id, payload)
      values (${token}, ${userId}, ${JSON.stringify(payload)}::jsonb)
    `;
    await sql`
      delete from public.shared_briefs
      where user_id = ${userId}
        and token in (
          select token from public.shared_briefs
          where user_id = ${userId}
          order by created_at desc
          offset ${SHARE_CAP}
        )
    `;
    return { token, error: null };
  } catch (error) {
    return { token: null, error: publicError(error) };
  }
}

export async function getSharedBrief(
  token: string,
): Promise<{ brief: SharedBrief | null; error: string | null }> {
  try {
    if (!token || token.length < 8 || token.length > 64) {
      return { brief: null, error: null };
    }
    const sql = await getSql();
    const rows = (await sql`
      select payload from public.shared_briefs
      where token = ${token}
      limit 1
    `) as Array<{ payload: unknown }>;
    const brief = rows[0] ? asSharedBrief(rows[0].payload) : null;
    return { brief, error: null };
  } catch (error) {
    return { brief: null, error: publicError(error) };
  }
}
