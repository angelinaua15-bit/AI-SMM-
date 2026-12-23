import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";

const STATUSES = ["planned", "ready", "published"];

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/calendar/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { status?: string; date?: string; image_url?: string | null };
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.status && STATUSES.includes(body.status)) patch.status = body.status;
  if (body.date && /^\d{4}-\d{2}-\d{2}$/.test(body.date)) patch.date = body.date;
  if (body.image_url === null) patch.image_url = null;
  else if (typeof body.image_url === "string" && body.image_url.startsWith("https://")) patch.image_url = body.image_url;
  const { error } = await supabase.from("calendar_items").update(patch).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/calendar/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { error } = await supabase.from("calendar_items").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
