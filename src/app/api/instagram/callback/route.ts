import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { exchangeCode, findInstagramAccounts, MetaError } from "@/lib/meta";
import { saveAccount } from "@/lib/instagram";
import { seal } from "@/lib/secret-box";

export const maxDuration = 60;


/** Meta sends the person back here with ?code&state after they granted access. */
export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const back = (msg: string, ok = false) => {
    const res = NextResponse.redirect(`${origin}/app/business?instagram=${encodeURIComponent(msg)}${ok ? "&ok=1" : ""}`);
    res.cookies.delete({ name: "ig_oauth", path: "/api/instagram" });
    return res;
  };

  const sp = req.nextUrl.searchParams;
  if (sp.get("error")) return back(sp.get("error_reason") === "user_denied" ? "Ви скасували підключення Instagram." : "Meta не дала доступ. Спробуйте ще раз.");

  let saved: { state?: string; businessId?: string } = {};
  try {
    saved = JSON.parse(req.cookies.get("ig_oauth")?.value || "{}");
  } catch {}
  const code = sp.get("code");
  if (!code || !saved.state || sp.get("state") !== saved.state || !saved.businessId) {
    return back("Сесія підключення застаріла. Натисніть «Підключити Instagram» ще раз.");
  }

  const { supabase, user } = await getUser();
  if (!user) return NextResponse.redirect(`${origin}/login?next=/app/business`);
  const { data: biz } = await supabase.from("businesses").select("id").eq("id", saved.businessId).single();
  if (!biz) return back("Бізнес не знайдено");

  try {
    const { token, expiresAt } = await exchangeCode(code);
    const { accounts, scopes, diagnostics } = await findInstagramAccounts(token);
    if (!accounts.length) {
      return back(
        "Не знайшли Instagram-акаунт. Під час входу позначте свій Instagram галочкою; він має бути професійним (Business або Creator)." +
          (scopes.length ? ` Надані дозволи: ${scopes.join(", ")}.` : "") +
          (diagnostics ? ` Деталі: ${diagnostics}.` : ""),
      );
    }
    if (accounts.length === 1) {
      await saveAccount(user.id, biz.id, accounts[0], expiresAt);
      return back(`Instagram @${accounts[0].username || accounts[0].name} підключено`, true);
    }
    // Several accounts: let the person choose. The list (with tokens) stays encrypted in an httpOnly cookie.
    const res = NextResponse.redirect(`${origin}/app/business?instagram_choose=1`);
    res.cookies.delete({ name: "ig_oauth", path: "/api/instagram" });
    res.cookies.set("ig_choices", seal(JSON.stringify({ businessId: biz.id, expiresAt, accounts })), {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });
    return res;
  } catch (e) {
    return back(e instanceof MetaError || e instanceof Error ? e.message : "Не вдалося підключити Instagram");
  }
}
