import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { generateVisual } from "@/lib/ai/tools";

export const maxDuration = 120;

/** Generates a visual for a calendar item that has none, and saves it on the item. */
export async function POST(_req: NextRequest, ctx: RouteContext<"/api/calendar/[id]/image">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: item } = await supabase
    .from("calendar_items")
    .select("id, business_id, platform, format, topic, hook, caption")
    .eq("id", id)
    .single();
  if (!item) return NextResponse.json({ error: "Не знайдено" }, { status: 404 });

  const { data: biz } = item.business_id
    ? await supabase.from("businesses").select("name, niche, description, brand_colors, tone").eq("id", item.business_id).single()
    : { data: null };

  const vertical = /stor|reel|сторіс|рілс|tiktok|shorts/i.test(`${item.format} ${item.platform}`);
  const prompt = [
    `Premium social media visual for ${item.platform} (${item.format}).`,
    biz ? `Business: ${biz.name}${biz.niche ? `, ${biz.niche}` : ""}. ${biz.description || ""}` : "",
    `Topic: ${item.topic}.`,
    item.hook ? `Hook: ${item.hook}.` : "",
    item.caption ? `Post text (for context only): ${String(item.caption).slice(0, 600)}` : "",
    biz?.brand_colors ? `Brand colours: ${biz.brand_colors}.` : "",
    "Photorealistic or clean editorial style, natural light, strong composition, no text, no letters, no logos.",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const url = await generateVisual(prompt, vertical ? "9:16" : "4:5", {
      supabase,
      userId: user.id,
      conversationId: null,
      businessId: item.business_id,
    });
    await supabase.from("calendar_items").update({ image_url: url, updated_at: new Date().toISOString() }).eq("id", id);
    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Не вдалося згенерувати фото" }, { status: 500 });
  }
}
