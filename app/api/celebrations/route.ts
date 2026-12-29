import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { sqlClient } from "@/lib/db";
import { createInvitationToken, hashToken } from "@/lib/security";
import { celebrationSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const sql = sqlClient();
    const rows = await sql`
      SELECT id, title, reveal_at AS "revealAt", timezone, created_at AS "createdAt"
      FROM celebrations
      WHERE owner_clerk_id = ${userId}
      ORDER BY created_at DESC
    `;
    return NextResponse.json({ celebrations: rows });
  } catch {
    return NextResponse.json({ error: "Could not load celebrations" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = celebrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid celebration data", details: parsed.error.flatten() }, { status: 400 });
  }

  let timezoneIsValid = true;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: parsed.data.timezone });
  } catch {
    timezoneIsValid = false;
  }
  if (!timezoneIsValid) {
    return NextResponse.json({ error: "Invalid timezone" }, { status: 400 });
  }

  const revealTime = new Date(parsed.data.revealAt).getTime();
  if (!Number.isFinite(revealTime) || revealTime <= Date.now()) {
    return NextResponse.json({ error: "Reveal date must be in the future" }, { status: 400 });
  }

  const token = createInvitationToken();
  try {
    const sql = sqlClient();
    const rows = await sql`
      INSERT INTO celebrations (
        owner_clerk_id, title, recipient_email, reveal_at, timezone, invitation_token_hash
      )
      VALUES (
        ${userId}, ${parsed.data.title}, ${parsed.data.recipientEmail.trim().toLowerCase()},
        ${parsed.data.revealAt}, ${parsed.data.timezone}, ${hashToken(token)}
      )
      RETURNING id, title, reveal_at AS "revealAt", timezone, created_at AS "createdAt"
    `;
    const celebration = rows[0];
    return NextResponse.json({
      celebration,
      invitationUrl: `${new URL(request.url).origin}/b/${token}`,
    }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create celebration" }, { status: 503 });
  }
}
