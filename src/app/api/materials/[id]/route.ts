import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { describeImage } from "@/lib/ai/openai";

export const maxDuration = 60;

/** Edit a material's title/text, or ask the AI to describe a photo again ({ describe: true }). */
export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/materials/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { title?: string; content?: string; describe?: boolean };

  const patch: Record<string, unknown> = {};
  if (typeof body.title === "string") patch.title = body.title.trim().slice(0, 200);
  if (typeof body.content === "string") patch.content = body.content.trim().slice(0, 20000);
  if (body.describe) {
    const { data: m } = await supabase.from("materials").select("url, kind").eq("id", id).single();
    if (m?.kind === "image" && m.url) {
      const d = await describeImage(m.url);
      if (!d) return NextResponse.json({ error: "Не вдалося описати фото (перевірте ключ OpenAI)" }, { status: 502 });
      patch.content = d;
    }
  }
  const { data, error } = await supabase.from("materials").update(patch).eq("id", id).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ material: data });
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/materials/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { error } = await supabase.from("materials").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
