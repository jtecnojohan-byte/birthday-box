import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { sqlClient } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const sql = sqlClient();
    const celebrations = await sql`
      SELECT id, title, reveal_at AS "revealAt", timezone, created_at AS "createdAt"
      FROM celebrations
      WHERE owner_clerk_id = ${userId}
      ORDER BY created_at DESC
    `;
    const gifts = await sql`
      SELECT g.id, g.celebration_id AS "celebrationId",
             g.display_title AS "displayTitle", g.guest_name AS "guestName",
             g.status, g.created_at AS "createdAt"
      FROM gifts g
      INNER JOIN celebrations c ON c.id = g.celebration_id
      WHERE c.owner_clerk_id = ${userId}
      ORDER BY g.created_at DESC
    `;

    const stats = {
      total: gifts.length,
      pending: gifts.filter(g => g.status === "pending").length,
      approved: gifts.filter(g => g.status === "approved").length,
      rejected: gifts.filter(g => g.status === "rejected").length,
    };

    return NextResponse.json({ celebrations, gifts, stats }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Could not load organizer dashboard" }, { status: 503 });
  }
}
