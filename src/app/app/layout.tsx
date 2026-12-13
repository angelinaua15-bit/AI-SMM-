import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { Sidebar } from "@/components/app/sidebar";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: conversations }] = await Promise.all([
    supabase.from("profiles").select("business_name, full_name, onboarded, niche").eq("id", user.id).single(),
    supabase.from("conversations").select("id, title, updated_at").order("updated_at", { ascending: false }).limit(100),
  ]);
  if (!profile?.onboarded) redirect("/onboarding");

  return (
    <div className="flex h-dvh overflow-hidden bg-aurora">
      <Sidebar
        conversations={conversations ?? []}
        business={profile.business_name || "Мій бізнес"}
        niche={profile.niche || ""}
        email={user.email || ""}
      />
      <div className="relative flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
