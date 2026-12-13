import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";

/** /app → opens the latest chat, or starts the first one. */
export default async function AppHome() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("onboarded").eq("id", user.id).single();
  if (!profile?.onboarded) redirect("/onboarding");
  const { data: latest } = await supabase
    .from("conversations")
    .select("id")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (latest) redirect(`/app/c/${latest.id}`);

  const { data: conv } = await supabase.from("conversations").insert({ user_id: user.id }).select("id").single();
  redirect(conv ? `/app/c/${conv.id}?greet=1` : "/app/business");
}
