"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  Clapperboard,
  Copy,
  Download,
  Expand,
  Loader2,
  Wand2,
} from "lucide-react";
import type { Attachment, ContentPlanItem } from "@/lib/utils";
import { cn } from "@/lib/utils";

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
    "inline-flex h-8 items-center gap-1.5 rounded-lg bg-black/40 px-2.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-black/60";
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
    case "error":
      return (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300/20 bg-amber-400/[0.07] p-4 text-sm text-amber-100/90">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-300" />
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
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300/20 bg-amber-400/[0.07] p-4 text-sm text-amber-100/90">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-300" />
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

function PlanCard({ title, items, onAction }: { title: string; items: ContentPlanItem[]; onAction: (t: string) => void }) {
  const { copied, copy } = useCopy();
  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <CalendarDays className="size-4 text-champagne" />
          <span className="font-semibold text-white">{title}</span>
        </div>
        <button onClick={() => copy(planToText(title, items))} className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 hover:text-white">
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Скопійовано" : "Копіювати"}
        </button>
      </div>
      <div className="divide-y divide-white/[0.05]">
        {items.map((it, i) => (
          <div key={i} className="grid gap-2 px-5 py-3.5 sm:grid-cols-[110px_1fr_auto] sm:items-center">
            <div>
              <div className="text-sm font-semibold text-white">{it.day}</div>
              <div className="text-xs text-white/40">{it.platform}</div>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-glow-blue/15 px-2 py-0.5 text-[11px] font-semibold text-[#a9c2ff]">{it.format}</span>
                {it.goal && <span className="text-[11px] text-white/35">{it.goal}</span>}
              </div>
              <div className="mt-1 text-sm text-white/85">{it.topic}</div>
              {it.hook && <div className="mt-0.5 text-xs italic text-white/45">«{it.hook}»</div>}
            </div>
            <button
              onClick={() => onAction(`Створи готовий пост і фото для пункту плану: ${it.day}, ${it.format} — ${it.topic}`)}
              className="justify-self-start rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-white/70 transition hover:border-white/25 hover:text-white sm:justify-self-end"
            >
              Створити
            </button>
          </div>
        ))}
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
  onAction,
}: {
  platform: string;
  format: string;
  caption: string;
  hashtags: string[];
  visual_idea?: string;
  best_time?: string;
  onAction: (t: string) => void;
}) {
  const { copied, copy } = useCopy();
  const tags = hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ");
  return (
    <div className="glass ring-gradient overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-champagne">
          {format} · {platform}
        </span>
        {best_time && <span className="text-xs text-white/40">Публікувати: {best_time}</span>}
      </div>
      <div className="whitespace-pre-wrap px-5 py-3 text-[15px] leading-relaxed text-white/90">{caption}</div>
      {tags && <div className="px-5 pb-3 text-sm text-[#8fb0ff]">{tags}</div>}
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
