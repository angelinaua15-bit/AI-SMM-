import { CalendarBoard, type CalendarItem } from "./board";
import { MobileMenuButton } from "@/components/app/sidebar";
import { getWorkspace } from "@/lib/workspace";

export const metadata = { title: "Календар" };

export default async function CalendarPage({ searchParams }: PageProps<"/app/calendar">) {
  const { m } = await searchParams;
  const { supabase, active } = await getWorkspace();

  const now = new Date();
  const [y, mo] =
    typeof m === "string" && /^\d{4}-\d{2}$/.test(m) ? m.split("-").map(Number) : [now.getFullYear(), now.getMonth() + 1];
  const pad = (n: number) => String(n).padStart(2, "0");
  const from = `${y}-${pad(mo)}-01`;
  const last = new Date(y, mo, 0).getDate();
  const to = `${y}-${pad(mo)}-${pad(last)}`;

  const [{ data: items }, { count: upcoming }, { data: ig }] = await Promise.all([
    supabase
      .from("calendar_items")
      .select("*")
      .eq("business_id", active.id)
      .gte("date", from)
      .lte("date", to)
      .order("date")
      .order("created_at"),
    supabase
      .from("calendar_items")
      .select("id", { count: "exact", head: true })
      .eq("business_id", active.id)
      .neq("status", "published")
      .gte("date", `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`),
    supabase.from("social_accounts").select("username").eq("business_id", active.id).eq("provider", "instagram").maybeSingle(),
  ]);

  return (
    <div className="scrollbar-thin flex-1 overflow-y-auto">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-10">
        <div className="flex items-center gap-3">
          <MobileMenuButton />
          <h1 className="text-3xl font-semibold tracking-[-0.035em] text-white md:text-4xl">Календар</h1>
        </div>
        <p className="mt-2 text-white/50">
          Публікації {active.name}. Додавайте їх з контент-плану чи поста в чаті й позначайте, що вже опубліковано
          {upcoming ? ` · попереду ${upcoming}` : ""}.
        </p>
        <CalendarBoard key={`${active.id}-${y}-${mo}`} year={y} month={mo} items={(items ?? []) as CalendarItem[]} instagram={ig?.username ?? null} />
      </div>
    </div>
  );
}
