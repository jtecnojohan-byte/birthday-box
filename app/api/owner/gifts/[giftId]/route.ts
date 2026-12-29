import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { sqlClient } from "@/lib/db";

export const runtime = "nodejs";

const updateSchema = z.object({
  displayTitle: z.string().trim().min(1).max(100).optional(),
  guestName: z.string().trim().min(1).max(80).optional(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
}).refine(value => Object.keys(value).length > 0);

export async function PATCH(request: Request, context: { params: Promise<{ giftId: string }> }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { giftId } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(giftId)) {
    return NextResponse.json({ error: "Gift not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid gift update" }, { status: 400 });
  }

  try {
    const sql = sqlClient();
    const rows = await sql`
      UPDATE gifts AS g
      SET display_title = COALESCE(${parsed.data.displayTitle ?? null}, g.display_title),
          guest_name = COALESCE(${parsed.data.guestName ?? null}, g.guest_name),
          status = COALESCE(${parsed.data.status ?? null}, g.status)
      FROM celebrations AS c
      WHERE g.id = ${giftId}::uuid
        AND c.id = g.celebration_id
        AND c.owner_clerk_id = ${userId}
      RETURNING g.id, g.display_title AS "displayTitle", g.guest_name AS "guestName",
                g.status, g.created_at AS "createdAt"
    `;
    if (!rows[0]) return NextResponse.json({ error: "Gift not found" }, { status: 404 });
    return NextResponse.json({ gift: rows[0] }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not update gift" }, { status: 503 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ giftId: string }> }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { giftId } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(giftId)) {
    return NextResponse.json({ error: "Gift not found" }, { status: 404 });
  }

  try {
    const sql = sqlClient();
    const rows = await sql`
      DELETE FROM gifts AS g
      USING celebrations AS c
      WHERE g.id = ${giftId}::uuid
        AND c.id = g.celebration_id
        AND c.owner_clerk_id = ${userId}
      RETURNING g.id
    `;
    if (!rows[0]) return NextResponse.json({ error: "Gift not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not delete gift" }, { status: 503 });
  }
}
