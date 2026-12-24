import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { loginUrl, metaConfigured } from "@/lib/meta";

/** Starts "Connect Instagram" for a business: remembers state in a cookie, sends the person to Meta. */
export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const businessId = req.nextUrl.searchParams.get("business") || "";
  const back = (msg: string) => NextResponse.redirect(`${origin}/app/business?instagram=${encodeURIComponent(msg)}`);

  const { supabase, user } = await getUser();
  if (!user) return NextResponse.redirect(`${origin}/login?next=/app/business`);
  if (!metaConfigured()) return back("Підключення Instagram ще не налаштоване (немає META_APP_SECRET у Vercel).");

  const { data: biz } = await supabase.from("businesses").select("id").eq("id", businessId).single();
  if (!biz) return back("Бізнес не знайдено");

  const state = randomBytes(16).toString("hex");
  const res = NextResponse.redirect(loginUrl(state));
  res.cookies.set("ig_oauth", JSON.stringify({ state, businessId }), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/api/instagram",
    maxAge: 600,
  });
  return res;
}
