import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/materials/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { error } = await supabase.from("materials").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
