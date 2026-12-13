import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/conversations/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { title } = (await req.json()) as { title?: string };
  if (!title?.trim()) return NextResponse.json({ error: "Empty title" }, { status: 400 });
  await supabase.from("conversations").update({ title: title.trim().slice(0, 80) }).eq("id", id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/conversations/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await supabase.from("conversations").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
