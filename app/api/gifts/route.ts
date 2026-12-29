import { NextResponse } from "next/server";
import { sqlClient } from "@/lib/db";
import { hashToken } from "@/lib/security";
import { giftSchema } from "@/lib/validation";

export const runtime = "nodejs";

// Invitation tokens are write-only: possession of the invitation never grants
// permission to read the private contents of a gift box.
export async function GET() {
  return NextResponse.json(
    { error: "Gift contents are available only to the verified recipient." },
    { status: 403, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = giftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid gift data", details: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const sql = sqlClient();
    const celebrations = await sql`
      SELECT id, reveal_at AS "revealAt"
      FROM celebrations
      WHERE invitation_token_hash = ${hashToken(parsed.data.celebrationToken)}
      LIMIT 1
    `;
    const celebration = celebrations[0];
    if (!celebration) return NextResponse.json({ error: "Invitation not found" }, { status: 404 });

    if (new Date(String(celebration.revealAt)).getTime() <= Date.now()) {
      return NextResponse.json({ error: "This gift box is closed" }, { status: 409 });
    }

    const gifts = await sql`
      INSERT INTO gifts (celebration_id, guest_name, message, link)
      VALUES (
        ${celebration.id},
        ${parsed.data.guestName},
        ${parsed.data.message},
        ${parsed.data.link || null}
      )
      RETURNING id, guest_name AS "guestName", message, link, status, created_at AS "createdAt"
    `;
    return NextResponse.json({ gift: gifts[0] }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not submit gift" }, { status: 503 });
  }
}
