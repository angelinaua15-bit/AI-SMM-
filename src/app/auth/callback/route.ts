import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/** Handles email confirmation and password-reset links from Supabase. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const nextParam = searchParams.get("next") || "/app";
  const next = nextParam.startsWith("/") ? nextParam : "/app";

  const supabase = await createClient();
  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  }

  if (ok) return NextResponse.redirect(`${origin}${next}`);
  if (searchParams.get("error") || searchParams.get("error_description")) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent("Не вдалося увійти через Google чи Apple. Спробуйте ще раз або увійдіть через email.")}`,
    );
  }
  // With email links the address is already confirmed by Supabase before this redirect;
  // the code exchange fails when the link is opened in another browser or device.
  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent("Пошту підтверджено. Увійдіть з вашим email і паролем.")}`,
  );
}
