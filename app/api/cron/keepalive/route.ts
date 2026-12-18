import { NextRequest, NextResponse } from "next/server";
import { pingDatabase } from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";
import { reportError } from "@/lib/monitor";

export const dynamic = "force-dynamic";

// Supabase's free plan pauses a project after ~7 days without database requests.
// Vercel Cron calls this once a day (see vercel.json) so a quiet week before
// launch doesn't take the app offline. It reads a single id and changes nothing.
export async function GET(req: NextRequest) {
  // Vercel sends `Authorization: Bearer <CRON_SECRET>` when CRON_SECRET is set.
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = await rateLimit(req, { bucket: "keepalive", limit: 5, windowMs: 60_000 });
  if (limited) return limited;

  try {
    await pingDatabase();
    return NextResponse.json({ ok: true, at: new Date().toISOString() });
  } catch (err) {
    // A non-2xx status shows up as a failed run in Vercel → Cron Jobs.
    await reportError("keepalive.ping", err);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
