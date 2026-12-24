import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";

/** Disconnects Instagram from a business: removes the stored account and its token. */
export async function DELETE(req: NextRequest) {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const businessId = req.nextUrl.searchParams.get("business");
  if (!businessId) return NextResponse.json({ error: "Немає бізнесу" }, { status: 400 });
  const { error } = await supabase
    .from("social_accounts")
    .delete()
    .eq("business_id", businessId)
    .eq("provider", "instagram");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
