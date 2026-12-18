import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { OnboardingWizard } from "./wizard";

export const metadata = { title: "Знайомство" };

export default async function OnboardingPage() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const [{ data: profile }, { count }] = await Promise.all([
    supabase.from("profiles").select("onboarded, full_name").eq("id", user.id).single(),
    supabase.from("businesses").select("id", { count: "exact", head: true }),
  ]);
  if (profile?.onboarded && (count ?? 0) > 0) redirect("/app");
  return <OnboardingWizard name={profile?.full_name || ""} />;
}
