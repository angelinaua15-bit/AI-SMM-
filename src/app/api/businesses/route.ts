import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { cleanBusiness, type ProfileInput } from "@/lib/profile";

/**
 * Creates a business and makes it active. Used by onboarding (first business)
 * and by «Додати бізнес». Opens the first chat, where the AI writes first.
 */
export async function POST(req: Request) {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Сесія завершилась — увійдіть знову." }, { status: 401 });

  let body: { business?: Partial<ProfileInput>; fullName?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Некоректні дані" }, { status: 400 });
  }

  const { data: business, error } = await supabase
    .from("businesses")
    .insert({ user_id: user.id, ...cleanBusiness(body.business ?? {}) })
    .select("id")
    .single();
  if (error || !business) return NextResponse.json({ error: error?.message || "Не вдалося створити бізнес" }, { status: 500 });

  await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      email: user.email,
      onboarded: true,
      active_business_id: business.id,
      ...(body.fullName?.trim() ? { full_name: body.fullName.trim().slice(0, 120) } : {}),
      updated_at: new Date().toISOString(),
    });

  // Reuse an empty chat left over from before onboarding, otherwise start one
  const { data: existing } = await supabase
    .from("conversations")
    .select("id, messages(count)")
    .is("business_id", null)
    .limit(5);
  const empty = existing?.find((c) => (c.messages as unknown as { count: number }[])?.[0]?.count === 0);
  let chatId = empty?.id as string | undefined;
  if (chatId) {
    await supabase.from("conversations").update({ business_id: business.id, title: "Знайомство і перші ідеї" }).eq("id", chatId);
  } else {
    const { data: conv } = await supabase
      .from("conversations")
      .insert({ user_id: user.id, business_id: business.id, title: "Знайомство і перші ідеї" })
      .select("id")
      .single();
    chatId = conv?.id;
  }

  return NextResponse.json({ ok: true, id: business.id, redirect: chatId ? `/app/c/${chatId}?greet=1` : "/app" });
}
