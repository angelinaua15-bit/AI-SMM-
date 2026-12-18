import { Sidebar } from "@/components/app/sidebar";
import { getWorkspace } from "@/lib/workspace";

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const { supabase, user, businesses, active } = await getWorkspace();
  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, title, updated_at, business_id")
    .order("updated_at", { ascending: false })
    .limit(300);

  return (
    <div className="flex h-dvh overflow-hidden bg-aurora">
      <Sidebar
        conversations={conversations ?? []}
        businesses={businesses.map((b) => ({ id: b.id, name: b.name, niche: b.niche }))}
        activeId={active.id}
        email={user.email || ""}
      />
      <div className="relative flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
