import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { OnboardingWizard } from "./wizard";

export const metadata = { title: "Знайомство" };

export default async function OnboardingPage() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("onboarded, full_name").eq("id", user.id).single();
  if (profile?.onboarded) redirect("/app");
  return <OnboardingWizard name={profile?.full_name || ""} />;
}
