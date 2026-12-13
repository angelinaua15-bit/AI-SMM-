"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/supabase/server";
import { SOCIALS } from "@/lib/utils";

export type ProfileInput = {
  full_name?: string;
  business_name: string;
  niche: string;
  description: string;
  audience: string;
  geography: string;
  goals: string[];
  tone: string;
  content_language: string;
  competitors: string;
  brand_colors: string;
} & Partial<Record<(typeof SOCIALS)[number]["key"], string>>;

function clean(input: ProfileInput) {
  const out: Record<string, unknown> = {};
  const textKeys = [
    "full_name", "business_name", "niche", "description", "audience", "geography",
    "tone", "content_language", "competitors", "brand_colors",
    ...SOCIALS.map((s) => s.key),
  ] as const;
  for (const k of textKeys) {
    const v = (input as Record<string, unknown>)[k];
    if (typeof v === "string") out[k] = v.trim().slice(0, 2000) || null;
  }
  out.goals = Array.isArray(input.goals) ? input.goals.slice(0, 10) : [];
  if (!out.content_language) out.content_language = "uk";
  return out;
}

export async function completeOnboarding(input: ProfileInput) {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, email: user.email, ...clean(input), onboarded: true, updated_at: new Date().toISOString() });
  if (error) return { error: error.message };

  const { data: conv } = await supabase
    .from("conversations")
    .insert({ user_id: user.id, title: "Знайомство і перші ідеї" })
    .select("id")
    .single();
  redirect(conv ? `/app/c/${conv.id}?greet=1` : "/app");
}

export async function updateProfile(input: ProfileInput) {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const { error } = await supabase
    .from("profiles")
    .update({ ...clean(input), updated_at: new Date().toISOString() })
    .eq("id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/app", "layout");
  return { ok: true };
}
