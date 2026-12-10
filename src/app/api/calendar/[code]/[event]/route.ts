// Downloadable .ics calendar file for one event. Only works for an event that belongs
// to the given invite code, and only once the event's time is set (not "TBD").
// Times are written in UTC, so phones in any time zone show the correct local time.
import { getCalendarEvent } from "@/lib/content.server";
import { buildIcs } from "@/lib/format";
import { siteOrigin } from "@/lib/site.server";

export async function GET(_req: Request, ctx: { params: Promise<{ code: string; event: string }> }) {
  const { code, event } = await ctx.params;
  const ev = getCalendarEvent(code, event);
  if (!ev) return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });

  const host = new URL(siteOrigin()).hostname;
  const body = buildIcs({ ...ev, uid: `${ev.uid.split("@")[0]}@${host}` });
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${ev.filename}"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
