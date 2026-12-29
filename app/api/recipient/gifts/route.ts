import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { sqlClient } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const celebrationId = new URL(request.url).searchParams.get("celebrationId") || "";
  if (!/^[0-9a-f-]{36}$/i.test(celebrationId)) {
    return NextResponse.json({ error: "Celebration not found" }, { status: 404 });
  }

  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const verifiedEmails = user.emailAddresses
      .filter(address => address.verification?.status === "verified")
      .map(address => address.emailAddress.trim().toLowerCase());

    if (verifiedEmails.length === 0) {
      return NextResponse.json({ error: "Verifica tu correo en tu cuenta antes de abrir la caja." }, { status: 403 });
    }

    const sql = sqlClient();
    const celebrations = await sql`
      SELECT id, title, reveal_at AS "revealAt", timezone
      FROM celebrations
      WHERE id = ${celebrationId}
        AND recipient_email IS NOT NULL
        AND LOWER(recipient_email) = ANY(${verifiedEmails})
      LIMIT 1
    `;
    const celebration = celebrations[0];
    if (!celebration) {
      return NextResponse.json({ error: "No tienes acceso a esta caja con los correos verificados de tu cuenta." }, { status: 404 });
    }

    if (new Date(String(celebration.revealAt)).getTime() > Date.now()) {
      return NextResponse.json({ error: "La caja todavía está cerrada." }, { status: 403 });
    }

    const gifts = await sql`
      SELECT id, display_title AS "displayTitle",
             guest_name AS "guestName", message, link,
             created_at AS "createdAt"
      FROM gifts
      WHERE celebration_id = ${celebration.id} AND status = 'approved'
      ORDER BY created_at ASC
    `;

    return NextResponse.json({ celebration, gifts }, {
      headers: { "Cache-Control": "no-store, private" },
    });
  } catch {
    return NextResponse.json({ error: "No se pudo comprobar el acceso a la caja." }, { status: 503 });
  }
}
