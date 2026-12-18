import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";

/** Switches the active business and returns where to go next (its latest chat). */
export async function POST(_req: NextRequest, ctx: RouteContext<"/api/businesses/[id]/activate">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: business } = await supabase.from("businesses").select("id").eq("id", id).maybeSingle();
  if (!business) return NextResponse.json({ error: "Бізнес не знайдено" }, { status: 404 });

  await supabase.from("profiles").update({ active_business_id: id }).eq("id", user.id);
  const { data: latest } = await supabase
    .from("conversations")
    .select("id")
    .eq("business_id", id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return NextResponse.json({ ok: true, redirect: latest ? `/app/c/${latest.id}` : "/app" });
}
