import { NextResponse } from "next/server";
import { sqlClient } from "@/lib/db";
import { hashToken } from "@/lib/security";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  if (!/^[A-Za-z0-9_-]{40,100}$/.test(token)) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  try {
    const sql = sqlClient();
    const rows = await sql`
      SELECT id, title, reveal_at AS "revealAt", timezone
      FROM celebrations
      WHERE invitation_token_hash = ${hashToken(token)}
      LIMIT 1
    `;
    const celebration = rows[0];
    if (!celebration) return NextResponse.json({ error: "Invitation not found" }, { status: 404 });

    const isRevealed = new Date(String(celebration.revealAt)).getTime() <= Date.now();
    return NextResponse.json({
      celebration: {
        id: celebration.id,
        title: celebration.title,
        revealAt: celebration.revealAt,
        timezone: celebration.timezone,
        isRevealed,
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Invitation service unavailable" }, { status: 503 });
  }
}
