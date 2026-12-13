import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { cleanProfile, type ProfileInput } from "@/lib/profile";

/**
 * Saves the business profile.
 * `complete: true` finishes onboarding and opens the first chat, where the AI writes first.
 */
export async function POST(req: Request) {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Сесія завершилась — увійдіть знову." }, { status: 401 });

  let body: { profile?: Partial<ProfileInput>; complete?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Некоректні дані" }, { status: 400 });
  }

  const fields = cleanProfile(body.profile ?? {});
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    email: user.email,
    ...fields,
    ...(body.complete ? { onboarded: true } : {}),
    updated_at: new Date().toISOString(),
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (!body.complete) return NextResponse.json({ ok: true });

  // Reuse an empty chat if one exists, otherwise start a new one
  const { data: existing } = await supabase
    .from("conversations")
    .select("id, messages(count)")
    .order("updated_at", { ascending: false })
    .limit(5);
  const empty = existing?.find((c) => (c.messages as unknown as { count: number }[])?.[0]?.count === 0);
  let id = empty?.id as string | undefined;
  if (id) {
    await supabase.from("conversations").update({ title: "Знайомство і перші ідеї" }).eq("id", id);
  } else {
    const { data: conv } = await supabase
      .from("conversations")
      .insert({ user_id: user.id, title: "Знайомство і перші ідеї" })
      .select("id")
      .single();
    id = conv?.id;
  }
  return NextResponse.json({ ok: true, redirect: id ? `/app/c/${id}?greet=1` : "/app" });
}
