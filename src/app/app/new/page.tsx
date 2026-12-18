import { redirect } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";

/** Opens a new chat in the active business and (optionally) starts it with a prompt: /app/new?prompt=… */
export default async function NewChat({ searchParams }: PageProps<"/app/new">) {
  const { prompt, deep } = await searchParams;
  const { supabase, user, active } = await getWorkspace();
  const { data: conv } = await supabase
    .from("conversations")
    .insert({ user_id: user.id, business_id: active.id })
    .select("id")
    .single();
  if (!conv) redirect("/app");
  const p = typeof prompt === "string" && prompt.trim() ? prompt.trim().slice(0, 1000) : "";
  redirect(p ? `/app/c/${conv.id}?prompt=${encodeURIComponent(p)}${deep === "1" ? "&deep=1" : ""}` : `/app/c/${conv.id}?greet=1`);
}
