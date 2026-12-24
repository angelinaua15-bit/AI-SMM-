"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Copy, Download, ExternalLink, Send, ImagePlus, Loader2, MessageSquarePlus, Sparkles, Trash2, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type CalendarItem = {
  id: string;
  date: string;
  platform: string;
  format: string;
  topic: string;
  hook: string | null;
  goal: string | null;
  caption: string | null;
  image_url: string | null;
  status: "planned" | "ready" | "published";
  video_url?: string | null;
  published_at?: string | null;
  external_permalink?: string | null;
  publish_error?: string | null;
};

const MONTHS = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
const WEEK = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];
const STATUS = {
  planned: { label: "Заплановано", dot: "bg-white/40", chip: "bg-white/[0.06] text-white/80" },
  ready: { label: "Готово", dot: "bg-amber-300", chip: "bg-amber-300/15 text-amber-100 light:text-amber-700" },
  published: { label: "Опубліковано", dot: "bg-emerald-400", chip: "bg-emerald-400/15 text-emerald-100 light:text-emerald-700 line-through decoration-emerald-200/40" },
} as const;

const pad = (n: number) => String(n).padStart(2, "0");

export function CalendarBoard({
  year,
  month,
  items: initial,
  instagram,
}: {
  year: number;
  month: number;
  items: CalendarItem[];
  instagram?: string | null;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = items.find((i) => i.id === openId) ?? null;
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  const cells = useMemo(() => {
    const first = new Date(year, month - 1, 1);
    const offset = (first.getDay() + 6) % 7; // Monday first
    const days = new Date(year, month, 0).getDate();
    const out: (string | null)[] = Array.from({ length: offset }, () => null);
    for (let d = 1; d <= days; d++) out.push(`${year}-${pad(month)}-${pad(d)}`);
    while (out.length % 7) out.push(null);
    return out;
  }, [year, month]);

  const byDay = useMemo(() => {
    const map = new Map<string, CalendarItem[]>();
    for (const it of items) map.set(it.date, [...(map.get(it.date) ?? []), it]);
    return map;
  }, [items]);

  const prev = month === 1 ? `${year - 1}-12` : `${year}-${pad(month - 1)}`;
  const next = month === 12 ? `${year + 1}-01` : `${year}-${pad(month + 1)}`;
  const counts = {
    all: items.length,
    published: items.filter((i) => i.status === "published").length,
  };

  async function update(id: string, patch: Partial<CalendarItem>) {
    setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    await fetch(`/api/calendar/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
    if (patch.date && !patch.date.startsWith(`${year}-${pad(month)}`)) {
      setOpenId(null);
      router.refresh();
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Прибрати цю публікацію з календаря?")) return;
    setItems((list) => list.filter((i) => i.id !== id));
    setOpenId(null);
    await fetch(`/api/calendar/${id}`, { method: "DELETE" });
  }

  const dayLabel = (key: string) => {
    const d = new Date(key + "T00:00:00");
    return `${WEEK[(d.getDay() + 6) % 7]}, ${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()}`;
  };

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link href={`/app/calendar?m=${prev}`} className="grid size-10 place-items-center rounded-xl border border-white/10 text-white/70 hover:border-white/30 hover:text-white" aria-label="Попередній місяць">
            <ChevronLeft className="size-5" />
          </Link>
          <div className="min-w-44 text-center text-xl font-semibold tracking-tight text-white">
            {MONTHS[month - 1]} {year}
          </div>
          <Link href={`/app/calendar?m=${next}`} className="grid size-10 place-items-center rounded-xl border border-white/10 text-white/70 hover:border-white/30 hover:text-white" aria-label="Наступний місяць">
            <ChevronRight className="size-5" />
          </Link>
          <Link href="/app/calendar" className="ml-1 rounded-xl px-3 py-2 text-sm font-medium text-white/55 hover:text-white">
            Сьогодні
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-white/55">
          {Object.entries(STATUS).map(([k, v]) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", v.dot)} /> {v.label}
            </span>
          ))}
          <span className="text-white/35">
            {counts.published}/{counts.all} опубліковано
          </span>
        </div>
      </div>

      {/* Month grid (desktop) */}
      <div className="mt-5 hidden overflow-hidden rounded-3xl border border-white/[0.07] md:block">
        <div className="grid grid-cols-7 border-b border-white/[0.07] bg-white/[0.02]">
          {WEEK.map((w) => (
            <div key={w} className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-white/40">
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((key, i) => (
            <div
              key={key ?? `empty-${i}`}
              className={cn(
                "min-h-32 border-b border-r border-white/[0.05] p-2 [&:nth-child(7n)]:border-r-0",
                !key && "bg-white/[0.01]",
              )}
            >
              {key && (
                <>
                  <div
                    className={cn(
                      "mb-1.5 grid size-7 place-items-center rounded-full text-xs font-semibold",
                      key === todayKey ? "bg-white text-ink-950" : "text-white/50",
                    )}
                  >
                    {+key.slice(8)}
                  </div>
                  <div className="space-y-1">
                    {(byDay.get(key) ?? []).map((it) => (
                      <button
                        key={it.id}
                        onClick={() => setOpenId(it.id)}
                        className={cn("flex w-full items-start gap-1.5 rounded-lg px-2 py-1.5 text-left text-[11.5px] leading-snug transition hover:brightness-125", STATUS[it.status].chip)}
                      >
                        <span className={cn("mt-1 size-1.5 shrink-0 rounded-full", STATUS[it.status].dot)} />
                        <span className="line-clamp-2">
                          <b className="font-semibold">{it.format}</b> · {it.topic}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Agenda (mobile) */}
      <div className="mt-5 space-y-4 md:hidden">
        {items.length === 0 && <EmptyState />}
        {[...byDay.entries()].map(([key, list]) => (
          <section key={key}>
            <h3 className={cn("mb-2 text-sm font-bold", key === todayKey ? "text-white" : "text-white/70")}>
              {dayLabel(key)}
              {key === todayKey && " · сьогодні"}
            </h3>
            <div className="space-y-2">
              {list.map((it) => (
                <button key={it.id} onClick={() => setOpenId(it.id)} className="glass flex w-full items-start gap-3 rounded-2xl p-3 text-left">
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", STATUS[it.status].dot)} />
                  <span className="min-w-0">
                    <span className="text-xs font-semibold text-white/50">
                      {it.format} · {it.platform}
                    </span>
                    <span className={cn("mt-0.5 block text-sm text-white", it.status === "published" && "line-through decoration-white/30")}>{it.topic}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      {items.length === 0 && (
        <div className="hidden md:block">
          <EmptyState />
        </div>
      )}

      {/* Detail drawer */}
      {open && (
        <>
          <div className="fixed inset-0 z-50 bg-black/60" onClick={() => setOpenId(null)} />
          <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-white/10 bg-ink-950">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
              <div className="text-sm font-semibold text-white/60">
                {open.format} · {open.platform}
              </div>
              <button onClick={() => setOpenId(null)} className="grid size-9 place-items-center rounded-lg text-white/60 hover:bg-white/5" aria-label="Закрити">
                <X className="size-5" />
              </button>
            </div>
            <div className="scrollbar-thin flex-1 space-y-5 overflow-y-auto p-5">
              <h2 className="text-xl font-semibold leading-snug text-white">{open.topic}</h2>
              {open.hook && <p className="text-sm italic text-white/55">«{open.hook}»</p>}
              <PostImage
                key={open.id}
                itemId={open.id}
                url={open.image_url}
                onChange={(url) => setItems((list) => list.map((i) => (i.id === open.id ? { ...i, image_url: url } : i)))}
              />
              <PublishBox
                key={`pub-${open.id}`}
                item={open}
                instagram={instagram}
                onPublished={(patch) => setItems((list) => list.map((i) => (i.id === open.id ? { ...i, ...patch } : i)))}
              />
              {open.caption && (
                <div className="rounded-2xl bg-white/[0.04] p-4">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-white/80">{open.caption}</div>
                  <button
                    onClick={() => navigator.clipboard.writeText(open.caption || "")}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 hover:text-white"
                  >
                    <Copy className="size-3.5" /> Копіювати текст
                  </button>
                </div>
              )}

              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Статус</div>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(STATUS) as CalendarItem["status"][]).map((s) => (
                    <button
                      key={s}
                      onClick={() => update(open.id, { status: s })}
                      className={cn(
                        "flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition",
                        open.status === s ? "border-white bg-white text-ink-950" : "border-white/12 text-white/70 hover:border-white/30",
                      )}
                    >
                      <span className={cn("size-2 rounded-full", STATUS[s].dot)} /> {STATUS[s].label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">Дата</div>
                <input
                  type="date"
                  value={open.date}
                  onChange={(e) => e.target.value && update(open.id, { date: e.target.value })}
                  className="h-11 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-white focus:border-white/30 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] p-4">
              <button onClick={() => remove(open.id)} className="inline-flex items-center gap-1.5 text-sm font-medium text-red-500 hover:text-red-400">
                <Trash2 className="size-4" /> Прибрати
              </button>
              <Link
                href={`/app/new?prompt=${encodeURIComponent(
                  `Створи готовий пост для календаря на ${dayLabel(open.date)}: ${open.format} (${open.platform}) — ${open.topic}${open.hook ? `. Хук: ${open.hook}` : ""}. Використай мої матеріали, якщо підходять.`,
                )}`}
                className="btn-light inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold"
              >
                <MessageSquarePlus className="size-4" /> Створити пост
              </Link>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="glass mt-5 rounded-3xl p-10 text-center">
      <p className="text-white/60">У цьому місяці публікацій ще немає.</p>
      <p className="mt-1 text-sm text-white/40">Попросіть AI скласти контент-план і натисніть «У календар».</p>
      <Link
        href={`/app/new?prompt=${encodeURIComponent("Склади контент-план на наступні 2 тижні з датами публікацій.")}`}
        className="btn-light mt-6 inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold"
      >
        Скласти контент-план
      </Link>
    </div>
  );
}

/** The post's picture in the drawer: show it, or generate / upload one when it is missing. */
function PostImage({ itemId, url, onChange }: { itemId: string; url: string | null; onChange: (url: string | null) => void }) {
  const [busy, setBusy] = useState<"gen" | "upload" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(next: string | null) {
    onChange(next);
    await fetch(`/api/calendar/${itemId}`, { method: "PATCH", body: JSON.stringify({ image_url: next }) });
  }

  async function generate() {
    setBusy("gen");
    setError(null);
    try {
      const res = await fetch(`/api/calendar/${itemId}/image`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Не вдалося згенерувати фото");
      onChange(json.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Помилка");
    } finally {
      setBusy(null);
    }
  }

  async function upload(file: File) {
    setBusy("upload");
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Не вдалося завантажити фото");
      await save(json.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Помилка");
    } finally {
      setBusy(null);
    }
  }

  const uploadBtn = (label: string) => (
    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-2 text-[13px] font-medium text-white/80 transition hover:border-white/30">
      {busy === "upload" ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} {label}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        disabled={!!busy}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
          e.target.value = "";
        }}
      />
    </label>
  );

  return (
    <div>
      {url ? (
        <div className="space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" className="aspect-[4/5] w-full max-w-xs rounded-2xl object-cover" />
          <div className="flex flex-wrap gap-2">
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              download
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-2 text-[13px] font-medium text-white/80 transition hover:border-white/30"
            >
              <Download className="size-4" /> Завантажити
            </a>
            <button
              onClick={generate}
              disabled={!!busy}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-2 text-[13px] font-medium text-white/80 transition hover:border-white/30 disabled:opacity-50"
            >
              {busy === "gen" ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />} Інше фото
            </button>
            {uploadBtn("Своє фото")}
          </div>
        </div>
      ) : (
        <div className="flex aspect-[4/3] w-full max-w-xs flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-5 text-center">
          {busy === "gen" ? (
            <>
              <Loader2 className="size-7 animate-spin text-white/50" />
              <p className="text-sm text-white/60">Генерую фото до поста… це до хвилини</p>
            </>
          ) : (
            <>
              <ImagePlus className="size-7 text-white/40" />
              <p className="text-sm text-white/60">У цього поста ще немає фото</p>
              <button onClick={generate} disabled={!!busy} className="btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold">
                <Sparkles className="size-4" /> Згенерувати фото
              </button>
              {uploadBtn("Завантажити своє")}
            </>
          )}
        </div>
      )}
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
}

/** "Publish to Instagram" for one calendar item, or a hint to connect Instagram first. */
function PublishBox({
  item,
  instagram,
  onPublished,
}: {
  item: CalendarItem;
  instagram?: string | null;
  onPublished: (patch: Partial<CalendarItem>) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(item.publish_error ?? null);
  const isInstagram = /instagram|інстаграм/i.test(item.platform);

  if (!isInstagram) return null;

  if (item.status === "published" && item.published_at) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4 text-sm">
        <span className="font-medium text-emerald-300 light:text-emerald-700">
          Опубліковано в Instagram {new Date(item.published_at).toLocaleString("uk-UA", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
        </span>
        {item.external_permalink && (
          <a href={item.external_permalink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-white underline-offset-4 hover:underline">
            Відкрити <ExternalLink className="size-3.5" />
          </a>
        )}
      </div>
    );
  }

  if (!instagram) {
    return (
      <a
        href="/app/business"
        className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-white/15 p-4 text-sm text-white/60 transition hover:border-white/30 hover:text-white"
      >
        Щоб публікувати одним натиском, підключіть Instagram у профілі бізнесу
        <ChevronRight className="size-4 shrink-0" />
      </a>
    );
  }

  const canPublish = Boolean(item.image_url || item.video_url);

  async function publish() {
    if (!window.confirm(`Опублікувати цей пост в Instagram @${instagram} зараз?`)) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/instagram/publish", { method: "POST", body: JSON.stringify({ itemId: item.id }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Не вдалося опублікувати");
      onPublished({ status: "published", published_at: new Date().toISOString(), external_permalink: json.permalink, publish_error: null });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Помилка");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        onClick={publish}
        disabled={busy || !canPublish}
        className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold disabled:opacity-50"
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        {busy ? "Публікую… до хвилини" : `Опублікувати в Instagram @${instagram}`}
      </button>
      {!canPublish && <p className="mt-2 text-xs text-white/45">Спершу додайте фото до поста — вище.</p>}
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
}
