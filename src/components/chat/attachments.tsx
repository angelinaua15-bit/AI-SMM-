"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUp,
  CalendarDays,
  CalendarPlus,
  Check,
  Clapperboard,
  Copy,
  Download,
  Expand,
  HelpCircle,
  LayoutGrid,
  Loader2,
  Wand2,
} from "lucide-react";
import type { Attachment, ClarifyingQuestion, ContentPlanItem, FeedTile } from "@/lib/utils";
import { cn } from "@/lib/utils";

/** Sends items to the calendar; returns a link to the month they landed in. */
function useAddToCalendar() {
  const [state, setState] = useState<{ busy: boolean; done?: string; error?: string }>({ busy: false });
  async function add(items: Record<string, unknown>[]) {
    setState({ busy: true });
    try {
      const res = await fetch("/api/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Не вдалося додати");
      setState({ busy: false, done: `/app/calendar${json.month ? `?m=${json.month}` : ""}` });
    } catch (e) {
      setState({ busy: false, error: e instanceof Error ? e.message : "Помилка" });
    }
  }
  return { ...state, add };
}

function CalendarAdded({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 light:text-emerald-700 hover:underline">
      <Check className="size-3.5" /> У календарі · відкрити
    </Link>
  );
}

export function useCopy() {
  const [copied, setCopied] = useState(false);
  return {
    copied,
    copy: async (text: string) => {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    },
  };
}

function IconButton({
  onClick,
  href,
  children,
  label,
}: {
  onClick?: () => void;
  href?: string;
  children: React.ReactNode;
  label: string;
}) {
  const cls =
    "on-media inline-flex h-8 items-center gap-1.5 rounded-lg bg-black/40 px-2.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-black/60";
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" download className={cls} aria-label={label}>
      {children}
    </a>
  ) : (
    <button onClick={onClick} className={cls} aria-label={label}>
      {children}
    </button>
  );
}

export function AttachmentView({ attachment: a, onAction }: { attachment: Attachment; onAction: (t: string) => void }) {
  switch (a.kind) {
    case "image":
      return <ImageCard url={a.url} prompt={a.prompt} onAction={onAction} />;
    case "video":
      return <VideoCard generationId={a.generationId} prompt={a.prompt} aspectRatio={a.aspectRatio} />;
    case "content_plan":
      return <PlanCard title={a.title} items={a.items} onAction={onAction} />;
    case "post":
      return <PostCard {...a} onAction={onAction} />;
    case "questions":
      return <QuestionsCard intro={a.intro} questions={a.questions} onAction={onAction} />;
    case "feed_grid":
      return <FeedGridCard {...a} onAction={onAction} />;
    case "error":
      return (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300/20 bg-amber-400/[0.07] p-4 text-sm text-amber-100/90 light:text-amber-700">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-300 light:text-amber-700" />
          {a.message}
        </div>
      );
  }
}

function ImageCard({ url, prompt, onAction }: { url: string; prompt?: string; onAction: (t: string) => void }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="group relative inline-block max-w-sm overflow-hidden rounded-2xl ring-1 ring-white/10">
      {!loaded && <div className="skeleton aspect-[4/5] w-72" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={(el) => {
          // The image may finish loading before React attaches onLoad
          if (el?.complete && el.naturalWidth > 0 && !loaded) setLoaded(true);
        }}
        src={url}
        alt={prompt || "Згенероване зображення"}
        onLoad={() => setLoaded(true)}
        className={cn("block w-full", !loaded && "hidden")}
      />
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap gap-1.5 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-0 transition group-hover:opacity-100 max-md:opacity-100">
        <IconButton href={url} label="Завантажити">
          <Download className="size-3.5" /> Завантажити
        </IconButton>
        <IconButton href={url} label="Відкрити">
          <Expand className="size-3.5" />
        </IconButton>
        <IconButton onClick={() => onAction(`Оживи це фото у відео 9:16 для Reels: ${url}`)} label="Оживити">
          <Clapperboard className="size-3.5" /> Оживити
        </IconButton>
        <IconButton onClick={() => onAction(`Зроби ще 2 варіанти цього зображення в іншому стилі: ${url}`)} label="Варіанти">
          <Wand2 className="size-3.5" /> Варіанти
        </IconButton>
      </div>
    </div>
  );
}

function VideoCard({ generationId, prompt, aspectRatio }: { generationId: string; prompt: string; aspectRatio?: string }) {
  const [state, setState] = useState<{ status: string; url?: string; error?: string }>({ status: "processing" });
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const started = Date.now();
    const tick = async () => {
      try {
        const res = await fetch(`/api/video/${generationId}`, { cache: "no-store" });
        const json = await res.json();
        if (!alive) return;
        setState(json);
        if (json.status === "processing") timer = setTimeout(tick, 6000);
      } catch {
        if (alive) timer = setTimeout(tick, 8000);
      }
    };
    tick();
    const clock = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => {
      alive = false;
      clearTimeout(timer);
      clearInterval(clock);
    };
  }, [generationId]);

  const vertical = aspectRatio === "9:16";

  if (state.status === "succeeded" && state.url) {
    return (
      <div className={cn("overflow-hidden rounded-2xl ring-1 ring-white/10", vertical ? "max-w-[280px]" : "max-w-md")}>
        <video src={state.url} controls playsInline loop className="block w-full bg-black" />
        <div className="flex items-center justify-between gap-2 bg-white/[0.04] px-3 py-2">
          <span className="truncate text-xs text-white/50">Kling AI · {aspectRatio}</span>
          <a href={state.url} download target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-glow-cyan">
            <Download className="size-3.5" /> MP4
          </a>
        </div>
      </div>
    );
  }

  if (state.status === "failed") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300/20 bg-amber-400/[0.07] p-4 text-sm text-amber-100/90 light:text-amber-700">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-300 light:text-amber-700" />
        Відео не вдалося згенерувати: {state.error || "спробуйте змінити опис"}.
      </div>
    );
  }

  return (
    <div className={cn("glass relative overflow-hidden rounded-2xl", vertical ? "aspect-[9/16] max-w-[240px]" : "aspect-video max-w-md")}>
      <div className="skeleton absolute inset-0" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-white">
          <Loader2 className="size-5 animate-spin text-ink-950" />
        </span>
        <div className="text-sm font-semibold text-white">Kling AI створює відео</div>
        <div className="text-xs text-white/50">
          {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")} · зазвичай 1–5 хв
        </div>
        <div className="line-clamp-3 text-[11px] text-white/35">{prompt}</div>
      </div>
    </div>
  );
}

function planToText(title: string, items: ContentPlanItem[]) {
  return [title, "", ...items.map((i) => `${i.day} · ${i.platform} · ${i.format}\n${i.topic}${i.hook ? `\nХук: ${i.hook}` : ""}`)].join("\n\n");
}

/** Items of the same day are grouped under one date heading. */
function groupPlan(items: ContentPlanItem[]) {
  const groups: { day: string; items: ContentPlanItem[] }[] = [];
  for (const it of items) {
    const day = (it.day || "").trim() || "Без дати";
    const g = groups.find((x) => x.day === day);
    if (g) g.items.push(it);
    else groups.push({ day, items: [it] });
  }
  return groups;
}

function PlanCard({ title, items, onAction }: { title: string; items: ContentPlanItem[]; onAction: (t: string) => void }) {
  const { copied, copy } = useCopy();
  const cal = useAddToCalendar();
  const groups = groupPlan(items);
  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5 md:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <CalendarDays className="size-4 shrink-0 text-champagne" />
          <span className="truncate font-semibold text-white">{title}</span>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          {cal.done ? (
            <CalendarAdded href={cal.done} />
          ) : (
            <button
              onClick={() => cal.add(items as unknown as Record<string, unknown>[])}
              disabled={cal.busy}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:underline disabled:opacity-50"
            >
              {cal.busy ? <Loader2 className="size-3.5 animate-spin" /> : <CalendarPlus className="size-3.5" />} У календар
            </button>
          )}
          <button onClick={() => copy(planToText(title, items))} className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 hover:text-white">
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Скопійовано" : "Копіювати"}
          </button>
        </div>
      </div>
      {cal.error && <div className="px-5 pt-3 text-xs text-red-300 light:text-red-700">{cal.error}</div>}
      <div className="divide-y divide-white/[0.06]">
        {groups.map((g) => (
          <section key={g.day} className="px-4 py-4 md:px-5">
            <h4 className="mb-2.5 text-[15px] font-bold text-white">{g.day}</h4>
            <div className="space-y-2">
              {g.items.map((it, i) => (
                <div key={i} className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/[0.05]">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white">{it.format}</span>
                    <span className="text-[11px] text-white/40">{it.platform}</span>
                    {it.goal && <span className="text-[11px] text-white/35">· {it.goal}</span>}
                  </div>
                  <div className="mt-1.5 text-sm leading-relaxed text-white/85">{it.topic}</div>
                  {it.hook && <div className="mt-1 text-xs italic text-white/45">«{it.hook}»</div>}
                  <button
                    onClick={() => onAction(`Створи готовий пост для пункту плану: ${it.day}, ${it.format} — ${it.topic}. Використай мої матеріали, якщо підходять.`)}
                    className="mt-2.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-white/70 transition hover:border-white/25 hover:text-white"
                  >
                    Створити
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/** Clarifying questions with tappable answers; the answers go back as one message. */
function QuestionsCard({
  intro,
  questions,
  onAction,
}: {
  intro?: string;
  questions: ClarifyingQuestion[];
  onAction: (t: string) => void;
}) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [custom, setCustom] = useState<Record<number, string>>({});
  const [sent, setSent] = useState(false);
  const value = (i: number) => (custom[i]?.trim() ? custom[i].trim() : answers[i]);
  const ready = questions.every((_, i) => value(i));

  function submit() {
    if (!ready || sent) return;
    setSent(true);
    onAction(questions.map((q, i) => `${q.question} — ${value(i)}`).join("\n"));
  }

  return (
    <div className="glass ring-gradient rounded-2xl p-4 md:p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-white">
        <HelpCircle className="size-4 text-champagne" /> Кілька уточнень
      </div>
      {intro && <p className="mt-1 text-sm text-white/55">{intro}</p>}
      <div className="mt-4 space-y-5">
        {questions.map((q, i) => (
          <div key={i}>
            <div className="text-[15px] font-medium text-white">{q.question}</div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {q.options.map((o) => (
                <button
                  key={o}
                  disabled={sent}
                  onClick={() => {
                    setAnswers((a) => ({ ...a, [i]: o }));
                    setCustom((c) => ({ ...c, [i]: "" }));
                  }}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition disabled:opacity-60",
                    answers[i] === o && !custom[i]
                      ? "border-white bg-white text-ink-950"
                      : "border-white/12 bg-white/[0.03] text-white/75 hover:border-white/30 hover:text-white",
                  )}
                >
                  {o}
                </button>
              ))}
            </div>
            <input
              disabled={sent}
              value={custom[i] || ""}
              onChange={(e) => setCustom((c) => ({ ...c, [i]: e.target.value }))}
              placeholder="Або свій варіант…"
              className="mt-2 h-9 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none"
            />
          </div>
        ))}
      </div>
      <button
        onClick={submit}
        disabled={!ready || sent}
        className="btn-light mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:opacity-40"
      >
        {sent ? <Check className="size-4" /> : <ArrowUp className="size-4" />}
        {sent ? "Відповіді надіслано" : "Надіслати відповіді"}
      </button>
    </div>
  );
}

/** Instagram profile mockup: header + 3-column grid of tiles. */
function FeedGridCard({
  title,
  username,
  bio,
  notes,
  tiles,
  onAction,
}: {
  title: string;
  username?: string;
  bio?: string;
  notes?: string;
  tiles: FeedTile[];
  onAction: (t: string) => void;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const missing = tiles.filter((t) => !t.image_url).length;
  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5 md:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <LayoutGrid className="size-4 shrink-0 text-champagne" />
          <span className="truncate font-semibold text-white">{title}</span>
        </div>
      </div>
      <div className="grid gap-5 p-4 md:grid-cols-[minmax(0,340px)_1fr] md:p-5">
        {/* phone-like profile */}
        <div className="on-media mx-auto w-full max-w-[340px] rounded-[26px] border border-white/10 bg-black p-3">
          <div className="flex items-center gap-3 px-1 pb-3 pt-1">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-tr from-champagne to-white p-[2px]">
              <span className="grid size-full place-items-center rounded-full bg-black text-lg font-bold text-white">
                {(username || title).slice(0, 1).toUpperCase()}
              </span>
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-white">{username ? `@${username}` : "ваш профіль"}</div>
              {bio && <div className="mt-0.5 whitespace-pre-line text-[11.5px] leading-snug text-white/70">{bio}</div>}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-[2px] overflow-hidden rounded-lg">
            {tiles.map((t, i) => (
              <button
                key={i}
                onClick={() => setOpen(open === i ? null : i)}
                className={cn("relative aspect-[4/5] overflow-hidden text-left", open === i && "ring-2 ring-white ring-inset")}
                style={{ background: t.image_url ? undefined : `linear-gradient(160deg, ${t.color || "#2a2a2e"}, #0b0b0c)` }}
              >
                {t.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.image_url} alt={t.title} loading="lazy" className="absolute inset-0 size-full object-cover" />
                )}
                <span className={cn("absolute inset-0", t.image_url ? "bg-gradient-to-t from-black/70 via-transparent to-transparent" : "")} />
                <span className="absolute inset-x-1.5 bottom-1.5 line-clamp-3 text-[10px] font-semibold leading-tight text-white">{t.title}</span>
                {/reels|відео/i.test(t.format) && <Clapperboard className="absolute right-1.5 top-1.5 size-3.5 text-white drop-shadow" />}
                {/карусел/i.test(t.format) && <Copy className="absolute right-1.5 top-1.5 size-3.5 text-white drop-shadow" />}
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          {notes && <p className="text-sm leading-relaxed text-white/70">{notes}</p>}
          {open !== null && tiles[open] ? (
            <div className="rounded-xl bg-white/[0.04] p-3.5 ring-1 ring-white/[0.06]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-champagne">
                {open + 1}. {tiles[open].format}
              </div>
              <div className="mt-1 font-semibold text-white">{tiles[open].title}</div>
              {tiles[open].visual && <p className="mt-1 text-sm text-white/60">{tiles[open].visual}</p>}
              <button
                onClick={() => onAction(`Створи готовий пост для плитки ${open + 1} сітки: ${tiles[open].format} — ${tiles[open].title}.`)}
                className="mt-3 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-white/80 hover:border-white/30"
              >
                Створити цей пост
              </button>
            </div>
          ) : (
            <p className="text-xs text-white/40">Натисніть на плитку, щоб побачити деталі.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {missing > 0 && (
              <button
                onClick={() => onAction("Згенеруй візуали для плиток сітки без фото (generate_images), зберігаючи порядок і стиль.")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.12]"
              >
                <Wand2 className="size-3.5" /> Згенерувати візуали ({missing})
              </button>
            )}
            <button
              onClick={() => onAction("Склади контент-план за цією сіткою з датами публікацій.")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.12]"
            >
              <CalendarDays className="size-3.5" /> Контент-план за сіткою
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PostCard({
  platform,
  format,
  caption,
  hashtags,
  visual_idea,
  best_time,
  image_url,
  onAction,
}: {
  platform: string;
  format: string;
  caption: string;
  hashtags: string[];
  visual_idea?: string;
  best_time?: string;
  image_url?: string;
  onAction: (t: string) => void;
}) {
  const { copied, copy } = useCopy();
  const cal = useAddToCalendar();
  const [picking, setPicking] = useState(false);
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 864e5);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const tags = hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ");
  return (
    <div className="glass ring-gradient overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-champagne">
          {format} · {platform}
        </span>
        {best_time && <span className="text-xs text-white/40">Публікувати: {best_time}</span>}
      </div>
      {image_url && (
        <div className="px-5 pt-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image_url} alt="" className="aspect-[4/5] w-full max-w-xs rounded-xl object-cover" />
        </div>
      )}
      <div className="whitespace-pre-wrap px-5 py-3 text-[15px] leading-relaxed text-white/90">{caption}</div>
      {tags && <div className="px-5 pb-3 text-sm text-champagne">{tags}</div>}
      {visual_idea && (
        <div className="mx-5 mb-4 rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-white/55">
          <span className="font-semibold text-white/70">Візуал: </span>
          {visual_idea}
        </div>
      )}
      <div className="flex flex-wrap gap-2 border-t border-white/[0.06] px-5 py-3">
        <button onClick={() => copy(`${caption}\n\n${tags}`)} className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.12]">
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Скопійовано" : "Копіювати текст"}
        </button>
        {visual_idea && (
          <button
            onClick={() => onAction(`Згенеруй фото для цього посту. Ідея візуалу: ${visual_idea}`)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.12]"
          >
            <Wand2 className="size-3.5" /> Згенерувати фото
          </button>
        )}
        {cal.done ? (
          <span className="inline-flex items-center px-1">
            <CalendarAdded href={cal.done} />
          </span>
        ) : picking ? (
          <span className="inline-flex items-center gap-1.5">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-8 rounded-lg border border-white/15 bg-white/[0.04] px-2 text-xs text-white [color-scheme:dark] focus:outline-none"
            />
            <button
              disabled={cal.busy}
              onClick={() =>
                cal.add([
                  {
                    date,
                    platform,
                    format,
                    topic: caption.split("\n")[0].slice(0, 140),
                    caption: `${caption}\n\n${tags}`.trim(),
                    image_url,
                  },
                ])
              }
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-white px-2.5 text-xs font-semibold text-ink-950 disabled:opacity-50"
            >
              {cal.busy ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />} Додати
            </button>
          </span>
        ) : (
          <button
            onClick={() => setPicking(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.12]"
          >
            <CalendarPlus className="size-3.5" /> У календар
          </button>
        )}
        <button
          onClick={() => onAction("Перепиши цей пост: коротше, з сильнішим хуком у першому реченні.")}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white/60 hover:text-white"
        >
          Покращити
        </button>
      </div>
    </div>
  );
}
