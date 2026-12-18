import Link from "next/link";
import { CalendarCheck, CalendarDays, FileText, FolderOpen, ImageIcon, LayoutGrid, MessageSquare, Video } from "lucide-react";
import { MobileMenuButton } from "@/components/app/sidebar";
import { getWorkspace } from "@/lib/workspace";
import type { Attachment } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const metadata = { title: "Аналітика" };

const DAYS = 30;

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

export default async function AnalyticsPage({ searchParams }: PageProps<"/app/analytics">) {
  const { b } = await searchParams;
  const { supabase, businesses, active } = await getWorkspace();
  const selected = businesses.find((x) => x.id === b) ?? active;

  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (DAYS - 1));
  const since90 = new Date(since);
  since90.setDate(since90.getDate() - (90 - DAYS));

  const [{ data: convs }, { data: gens }, { data: mats }] = await Promise.all([
    supabase.from("conversations").select("id, business_id"),
    supabase.from("generations").select("business_id, kind, status, created_at").neq("status", "failed").limit(10000),
    supabase.from("materials").select("business_id, kind").limit(10000),
  ]);
  const convBiz = new Map((convs ?? []).map((c) => [c.id, c.business_id as string | null]));
  const convIds = (convs ?? []).map((c) => c.id);
  const { data: msgs } = convIds.length
    ? await supabase
        .from("messages")
        .select("conversation_id, role, created_at")
        .in("conversation_id", convIds)
        .limit(20000)
    : { data: [] as { conversation_id: string; role: string; created_at: string }[] };

  // Per-business totals
  const rows = businesses.map((biz) => {
    const chats = (convs ?? []).filter((c) => c.business_id === biz.id).length;
    const requests = (msgs ?? []).filter((m) => m.role === "user" && convBiz.get(m.conversation_id) === biz.id).length;
    const images = (gens ?? []).filter((g) => g.business_id === biz.id && g.kind === "image").length;
    const videos = (gens ?? []).filter((g) => g.business_id === biz.id && g.kind === "video").length;
    const materials = (mats ?? []).filter((m) => m.business_id === biz.id).length;
    return { biz, chats, requests, images, videos, materials };
  });
  const current = rows.find((r) => r.biz.id === selected.id)!;

  // Daily activity for the selected business
  const days: { key: string; label: string; requests: number; media: number }[] = [];
  for (let i = 0; i < DAYS; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    days.push({ key: dayKey(d), label: `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, "0")}`, requests: 0, media: 0 });
  }
  const byKey = new Map(days.map((d) => [d.key, d]));
  for (const m of msgs ?? []) {
    if (m.role !== "user" || convBiz.get(m.conversation_id) !== selected.id) continue;
    const d = byKey.get(m.created_at.slice(0, 10));
    if (d) d.requests++;
  }
  for (const g of gens ?? []) {
    if (g.business_id !== selected.id) continue;
    const d = byKey.get(g.created_at.slice(0, 10));
    if (d) d.media++;
  }
  const max = Math.max(1, ...days.map((d) => d.requests + d.media));
  const total30 = days.reduce((s, d) => s + d.requests + d.media, 0);

  // What the AI produced for this business (last 90 days of answers)
  const bizConvIds = (convs ?? []).filter((c) => c.business_id === selected.id).map((c) => c.id);
  const { data: answers } = bizConvIds.length
    ? await supabase
        .from("messages")
        .select("attachments")
        .eq("role", "assistant")
        .in("conversation_id", bizConvIds)
        .gte("created_at", since90.toISOString())
        .limit(2000)
    : { data: [] as { attachments: Attachment[] }[] };
  const [{ count: planned }, { count: published }] = await Promise.all([
    supabase.from("calendar_items").select("id", { count: "exact", head: true }).eq("business_id", selected.id),
    supabase
      .from("calendar_items")
      .select("id", { count: "exact", head: true })
      .eq("business_id", selected.id)
      .eq("status", "published"),
  ]);
  const produced = { post: 0, content_plan: 0, feed_grid: 0 };
  for (const a of answers ?? []) {
    for (const att of (a.attachments as Attachment[]) ?? []) {
      if (att.kind in produced) produced[att.kind as keyof typeof produced]++;
    }
  }

  const W = 720;
  const H = 180;
  const bw = W / DAYS;

  const stats = [
    { icon: MessageSquare, label: "Чатів", value: current.chats },
    { icon: FileText, label: "Запитів до AI", value: current.requests },
    { icon: ImageIcon, label: "Фото", value: current.images },
    { icon: Video, label: "Відео", value: current.videos },
    { icon: FolderOpen, label: "Матеріалів", value: current.materials },
  ];

  return (
    <div className="scrollbar-thin flex-1 overflow-y-auto">
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
        <div className="flex items-center gap-3">
          <MobileMenuButton />
          <h1 className="text-3xl font-semibold tracking-[-0.035em] text-white md:text-4xl">Аналітика</h1>
        </div>
        <p className="mt-2 text-white/50">Активність і створений контент окремо по кожному бізнесу.</p>

        {/* business tabs */}
        <div className="scrollbar-thin -mx-1 mt-6 flex gap-2 overflow-x-auto px-1 pb-1">
          {businesses.map((biz) => (
            <Link
              key={biz.id}
              href={`/app/analytics?b=${biz.id}`}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition",
                biz.id === selected.id ? "border-white bg-white text-ink-950" : "border-white/12 text-white/65 hover:border-white/30 hover:text-white",
              )}
            >
              {biz.name}
            </Link>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="glass rounded-2xl p-4 md:p-5">
              <Icon className="size-4 text-white/40" />
              <div className="mt-3 text-3xl font-semibold tracking-tight text-white">{value}</div>
              <div className="mt-0.5 text-sm text-white/45">{label}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <div className="glass rounded-3xl p-5 md:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-semibold text-white">Активність за {DAYS} днів</h2>
              <div className="flex items-center gap-4 text-xs text-white/50">
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-white" /> Запити
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-champagne/50" /> Фото й відео
                </span>
              </div>
            </div>
            {total30 === 0 ? (
              <p className="mt-10 pb-8 text-center text-sm text-white/40">За останні 30 днів тут ще не було активності.</p>
            ) : (
              <svg viewBox={`0 0 ${W} ${H + 24}`} className="mt-5 w-full" role="img" aria-label="Активність по днях">
                {[0.25, 0.5, 0.75, 1].map((t) => (
                  <line key={t} x1="0" x2={W} y1={H - H * t} y2={H - H * t} stroke="var(--fg)" strokeOpacity="0.06" />
                ))}
                {days.map((d, i) => {
                  const hr = (d.requests / max) * H;
                  const hm = (d.media / max) * H;
                  const x = i * bw + bw * 0.18;
                  const w = bw * 0.64;
                  return (
                    <g key={d.key}>
                      <title>{`${d.label}: запитів ${d.requests}, фото/відео ${d.media}`}</title>
                      <rect x={x} y={H - hr} width={w} height={hr} rx="2" fill="var(--fg)" />
                      <rect x={x} y={H - hr - hm} width={w} height={hm} rx="2" fill="var(--accent-soft)" fillOpacity="0.5" />
                      {i % 5 === 0 && (
                        <text x={x + w / 2} y={H + 17} textAnchor="middle" fontSize="11" fill="var(--fg)" fillOpacity="0.4">
                          {d.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            )}
          </div>

          <div className="glass rounded-3xl p-5 md:p-6">
            <h2 className="font-semibold text-white">Створено AI · 90 днів</h2>
            <div className="mt-5 space-y-3">
              {[
                { icon: FileText, label: "Готових постів", value: produced.post },
                { icon: CalendarDays, label: "Контент-планів", value: produced.content_plan },
                { icon: LayoutGrid, label: "Сіток профілю", value: produced.feed_grid },
                { icon: ImageIcon, label: "Фото", value: current.images },
                { icon: Video, label: "Відео", value: current.videos },
                { icon: CalendarCheck, label: "Опубліковано з календаря", value: `${published ?? 0} / ${planned ?? 0}` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3.5 py-3">
                  <Icon className="size-4 text-white/45" />
                  <span className="flex-1 text-sm text-white/70">{label}</span>
                  <span className="font-semibold text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {businesses.length > 1 && (
          <div className="glass mt-4 overflow-hidden rounded-3xl">
            <h2 className="px-5 pt-5 font-semibold text-white md:px-6">Порівняння бізнесів</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-white/40">
                    <th className="px-5 py-2 font-semibold md:px-6">Бізнес</th>
                    <th className="px-3 py-2 text-right font-semibold">Чати</th>
                    <th className="px-3 py-2 text-right font-semibold">Запити</th>
                    <th className="px-3 py-2 text-right font-semibold">Фото</th>
                    <th className="px-3 py-2 text-right font-semibold">Відео</th>
                    <th className="px-5 py-2 text-right font-semibold md:px-6">Матеріали</th>
                  </tr>
                </thead>
                <tbody>
                  {rows
                    .slice()
                    .sort((a, z) => z.requests - a.requests)
                    .map((r) => (
                      <tr key={r.biz.id} className="border-t border-white/[0.06]">
                        <td className="px-5 py-3 md:px-6">
                          <Link href={`/app/analytics?b=${r.biz.id}`} className="font-medium text-white hover:underline">
                            {r.biz.name}
                          </Link>
                        </td>
                        <td className="px-3 py-3 text-right text-white/70">{r.chats}</td>
                        <td className="px-3 py-3 text-right text-white/70">{r.requests}</td>
                        <td className="px-3 py-3 text-right text-white/70">{r.images}</td>
                        <td className="px-3 py-3 text-right text-white/70">{r.videos}</td>
                        <td className="px-5 py-3 text-right text-white/70 md:px-6">{r.materials}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
