"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { photo, type PhotoKey } from "@/lib/photos";

const NICHES: { name: string; image: PhotoKey; prompt: string }[] = [
  { name: "Кав'ярні", image: "coffeePour", prompt: "Reels: ранок бариста за 7 секунд" },
  { name: "Бренди одягу", image: "fashionRedBlazer", prompt: "Карусель: 5 образів на вихідні" },
  { name: "Косметика і догляд", image: "serumDropper", prompt: "Фото: сироватка в сонячних тінях" },
  { name: "Ресторани", image: "chefSauce", prompt: "Stories: як народжується страва дня" },
  { name: "Фітнес-студії", image: "gymWoman", prompt: "Пост: челендж на 30 днів" },
  { name: "Квіткові крамниці", image: "flowersTable", prompt: "Контент-план до 14 лютого" },
  { name: "Онлайн-школи", image: "laptopStudy", prompt: "Пост: старт набору на курс" },
  { name: "Блогери й експерти", image: "creatorTripod", prompt: "10 ідей для Reels на тиждень" },
];

export function NicheCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * 360, behavior: "smooth" });

  return (
    <div className="relative">
      <div className="mb-8 flex items-center justify-end gap-2 px-5 md:px-8">
        <button
          onClick={() => scroll(-1)}
          className="grid size-12 place-items-center rounded-full border border-white/12 text-white/80 transition hover:border-white/30 hover:bg-white/5 hover:text-white"
          aria-label="Назад"
        >
          <ArrowLeft className="size-5" />
        </button>
        <button
          onClick={() => scroll(1)}
          className="grid size-12 place-items-center rounded-full border border-white/12 text-white/80 transition hover:border-white/30 hover:bg-white/5 hover:text-white"
          aria-label="Далі"
        >
          <ArrowRight className="size-5" />
        </button>
      </div>
      <div
        ref={ref}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 md:scroll-px-8 md:px-8"
      >
        {NICHES.map((n, idx) => (
          <article
            key={n.name}
            className="group relative aspect-[3/4] w-[78vw] max-w-[340px] shrink-0 snap-start overflow-hidden rounded-[28px] bg-ink-800 sm:w-[340px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo(n.image)}
              alt={n.name}
              loading="lazy"
              className="absolute inset-0 size-full object-cover transition duration-[1.4s] ease-out group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/10" />
            <div className="absolute left-5 top-5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur-md">
              {String(idx + 1).padStart(2, "0")}
            </div>
            <div className="absolute inset-x-0 bottom-0 p-6">
              <h3 className="text-2xl font-semibold tracking-tight text-white">{n.name}</h3>
              <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white/10 px-3.5 py-2.5 text-[13px] text-white/85 backdrop-blur-md transition duration-500 group-hover:bg-white/15">
                <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-glow-cyan" />
                {n.prompt}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
