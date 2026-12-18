import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { cleanBusiness, type ProfileInput } from "@/lib/profile";

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/businesses/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { business?: Partial<ProfileInput> };
  const { error } = await supabase
    .from("businesses")
    .update({ ...cleanBusiness(body.business ?? {}), updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

/** Deletes a business with its chats and materials. The last business cannot be deleted. */
export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/businesses/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: all } = await supabase.from("businesses").select("id").order("created_at");
  if (!all || all.length <= 1) {
    return NextResponse.json({ error: "Це ваш єдиний бізнес — його не можна видалити." }, { status: 400 });
  }
  const { error } = await supabase.from("businesses").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const next = all.find((b) => b.id !== id)!;
  await supabase.from("profiles").update({ active_business_id: next.id }).eq("id", user.id).eq("active_business_id", id);
  return NextResponse.json({ ok: true, activeId: next.id });
}
