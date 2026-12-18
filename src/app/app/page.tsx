import { redirect } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";

/** /app → the active business's latest chat, or its first one. */
export default async function AppHome() {
  const { supabase, user, active } = await getWorkspace();
  const { data: latest } = await supabase
    .from("conversations")
    .select("id")
    .eq("business_id", active.id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (latest) redirect(`/app/c/${latest.id}`);

  const { data: conv } = await supabase
    .from("conversations")
    .insert({ user_id: user.id, business_id: active.id })
    .select("id")
    .single();
  redirect(conv ? `/app/c/${conv.id}?greet=1` : "/app/business");
}
