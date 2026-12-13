"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";

const PROMPTS = [
  "Зроби Reels про нову зимову каву — затишно, повільно, тепле світло",
  "Контент-план для салону краси на тиждень: 5 постів і Stories щодня",
  "Фото для поста: сироватка на камені, м'які тіні, бежеві тони",
  "Напиши пост про старт набору на курс англійської з сильним хуком",
  "Карусель «5 образів на свято» для бренду одягу",
];

/** A prompt field that types example requests by itself. */
export function PromptBar() {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const full = PROMPTS[i];
    let t: ReturnType<typeof setTimeout>;
    if (!deleting && text.length < full.length) {
      t = setTimeout(() => setText(full.slice(0, text.length + 1)), 32);
    } else if (!deleting) {
      t = setTimeout(() => setDeleting(true), 2200);
    } else if (text.length > 0) {
      t = setTimeout(() => setText(full.slice(0, text.length - 1)), 14);
    } else {
      t = setTimeout(() => {
        setDeleting(false);
        setI((n) => (n + 1) % PROMPTS.length);
      }, 250);
    }
    return () => clearTimeout(t);
  }, [text, deleting, i]);

  return (
    <div className="ring-gradient relative mx-auto w-full max-w-2xl rounded-[22px] bg-ink-900/70 p-2 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white/[0.06]">
          <Sparkles className="size-[18px] text-ice" />
        </span>
        <div className="min-h-6 flex-1 truncate text-left text-[15px] text-white/85 md:text-base">
          {text}
          <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] animate-pulse bg-white/80" />
        </div>
        <Link
          href="/register"
          className="btn-light inline-flex h-11 shrink-0 items-center gap-1.5 rounded-2xl px-4 text-sm font-semibold transition md:px-5"
        >
          <span className="hidden sm:inline">Створити</span>
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
