import { NextResponse } from "next/server";
import { sqlClient } from "@/lib/db";
import { hashToken } from "@/lib/security";
import { giftSchema } from "@/lib/validation";

export const runtime = "nodejs";

function validToken(token: string) {
  return /^[A-Za-z0-9_-]{40,100}$/.test(token);
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!validToken(token)) return NextResponse.json({ error: "Invitation not found" }, { status: 404 });

  try {
    const sql = sqlClient();
    const rows = await sql`
      SELECT id, reveal_at AS "revealAt"
      FROM celebrations
      WHERE invitation_token_hash = ${hashToken(token)}
      LIMIT 1
    `;
    const celebration = rows[0];
    if (!celebration) return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
    if (new Date(String(celebration.revealAt)).getTime() > Date.now()) {
      return NextResponse.json({ error: "The gifts are still sealed" }, { status: 403 });
    }

    const gifts = await sql`
      SELECT id, guest_name AS "guestName", message, link, created_at AS "createdAt"
      FROM gifts
      WHERE celebration_id = ${celebration.id} AND status = 'approved'
      ORDER BY created_at ASC
    `;
    return NextResponse.json({ gifts }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not load gifts" }, { status: 503 });
  }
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
