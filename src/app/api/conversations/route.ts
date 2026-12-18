import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";

export async function GET() {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data } = await supabase
    .from("conversations")
    .select("id, title, updated_at, business_id")
    .order("updated_at", { ascending: false })
    .limit(300);
  return NextResponse.json({ conversations: data ?? [] });
}

/** New chat in the active business (or the business given in the body). */
export async function POST(req: Request) {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { businessId?: string };

  let businessId = body.businessId;
  if (!businessId) {
    const { data: profile } = await supabase.from("profiles").select("active_business_id").eq("id", user.id).single();
    businessId = profile?.active_business_id ?? undefined;
  }
  const { data, error } = await supabase
    .from("conversations")
    .insert({ user_id: user.id, business_id: businessId ?? null })
    .select("id, title, updated_at")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ conversation: data });
}
