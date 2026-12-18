import "server-only";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import type { Business } from "@/lib/utils";

/**
 * Loads the signed-in user, their businesses and the active one.
 * Redirects to sign-in or onboarding when needed.
 */
export async function getWorkspace() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: businesses }] = await Promise.all([
    supabase.from("profiles").select("full_name, onboarded, active_business_id").eq("id", user.id).single(),
    supabase.from("businesses").select("*").order("created_at", { ascending: true }),
  ]);
  const list = (businesses ?? []) as Business[];
  if (!profile?.onboarded || list.length === 0) redirect("/onboarding");

  const active = list.find((b) => b.id === profile.active_business_id) ?? list[0];
  return { supabase, user, profile, businesses: list, active };
}
