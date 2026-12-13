"use client";

import { Chip, Input, Label, SocialMark, Textarea } from "@/components/ui/primitives";
import { SOCIALS, cn } from "@/lib/utils";
import { photo, type PhotoKey } from "@/lib/photos";
import type { ProfileInput } from "@/lib/profile";

const NICHE_PHOTOS: Record<string, PhotoKey> = {
  "Кафе / ресторан": "coffeePour",
  "Салон краси": "pinkCosmetics",
  "Одяг і мода": "fashionRedBlazer",
  "Онлайн-школа": "laptopStudy",
  "Фітнес і спорт": "gymWoman",
  "Квіти й декор": "flowersTable",
  "Косметика": "serumDropper",
  "Блог / експерт": "creatorTripod",
  "Їжа й доставка": "chefSauce",
  "IT / SaaS": "typing",
  "E-commerce": "phonePhoto",
  "Послуги / B2B": "laptopUse",
};
export const NICHES = Object.keys(NICHE_PHOTOS);
export const GOALS = [
  "Більше продажів", "Зростання підписників", "Впізнаваність бренду", "Залучення та комунікація",
  "Ліди / заявки", "Запуск нового продукту",
];
export const TONES = [
  "Дружній і теплий", "Експертний", "Преміальний / елегантний", "Сміливий і зухвалий",
  "Грайливий з гумором", "Лаконічний і діловий",
];
export const LANGS = [
  { v: "uk", l: "Українська" },
  { v: "en", l: "English" },
  { v: "pl", l: "Polski" },
  { v: "de", l: "Deutsch" },
];

type Props = { value: ProfileInput; onChange: (v: ProfileInput) => void };

export function BusinessFields({ value, onChange }: Props) {
  const set = (patch: Partial<ProfileInput>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-6">
      <div>
        <Label>Назва бізнесу або бренду</Label>
        <Input value={value.business_name} onChange={(e) => set({ business_name: e.target.value })} placeholder="Напр. Кав'ярня «Зерно»" />
      </div>
      <div>
        <Label>Ніша</Label>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {NICHES.map((n) => {
            const active = value.niche === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => set({ niche: n })}
                className={cn(
                  "group relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink-800 text-left ring-1 transition",
                  active ? "ring-2 ring-white" : "ring-white/10 hover:ring-white/30",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo(NICHE_PHOTOS[n], 400)}
                  alt=""
                  loading="lazy"
                  className={cn("absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-110", !active && "opacity-70")}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                <span className="absolute inset-x-2 bottom-2 text-[12px] font-semibold leading-tight text-white">{n}</span>
                {active && (
                  <span className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-white text-[11px] font-bold text-ink-950">✓</span>
                )}
              </button>
            );
          })}
        </div>
        <Input
          className="mt-3"
          value={NICHES.includes(value.niche) ? "" : value.niche}
          onChange={(e) => set({ niche: e.target.value })}
          placeholder="Або впишіть свою нішу"
        />
      </div>
      <div>
        <Label hint="чим більше деталей — тим кращий контент">Що ви продаєте і чим відрізняєтесь</Label>
        <Textarea
          rows={4}
          value={value.description}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="Продукти чи послуги, ціновий сегмент, ваші переваги, історія бренду…"
        />
      </div>
    </div>
  );
}

export function AudienceFields({ value, onChange }: Props) {
  const set = (patch: Partial<ProfileInput>) => onChange({ ...value, ...patch });
  const toggleGoal = (g: string) =>
    set({ goals: value.goals.includes(g) ? value.goals.filter((x) => x !== g) : [...value.goals, g] });
  return (
    <div className="space-y-6">
      <div>
        <Label>Хто ваші клієнти</Label>
        <Textarea
          rows={3}
          value={value.audience}
          onChange={(e) => set({ audience: e.target.value })}
          placeholder="Вік, стать, інтереси, болі. Напр.: жінки 25–40, цінують натуральний догляд, мало часу…"
        />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label>Місто / країна</Label>
          <Input value={value.geography} onChange={(e) => set({ geography: e.target.value })} placeholder="Львів, Україна" />
        </div>
        <div>
          <Label>Мова контенту</Label>
          <div className="flex flex-wrap gap-2">
            {LANGS.map((l) => (
              <Chip key={l.v} active={value.content_language === l.v} onClick={() => set({ content_language: l.v })}>
                {l.l}
              </Chip>
            ))}
          </div>
        </div>
      </div>
      <div>
        <Label hint="можна кілька">Цілі в соцмережах</Label>
        <div className="flex flex-wrap gap-2">
          {GOALS.map((g) => (
            <Chip key={g} active={value.goals.includes(g)} onClick={() => toggleGoal(g)}>
              {g}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SocialFields({ value, onChange }: Props) {
  return (
    <div className="grid gap-3">
      {SOCIALS.map((s) => (
        <div key={s.key} className="glass-soft flex items-center gap-3 rounded-2xl p-2 pr-3">
          <SocialMark mark={s.mark} />
          <div className="min-w-0 flex-1">
            <div className="px-1 text-xs font-semibold text-white/50">{s.label}</div>
            <input
              value={value[s.key] || ""}
              onChange={(e) => onChange({ ...value, [s.key]: e.target.value })}
              placeholder={s.placeholder}
              className="w-full bg-transparent px-1 py-0.5 text-[15px] text-white placeholder:text-white/25 focus:outline-none"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function StyleFields({ value, onChange }: Props) {
  const set = (patch: Partial<ProfileInput>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-6">
      <div>
        <Label>Тон комунікації</Label>
        <div className="flex flex-wrap gap-2">
          {TONES.map((t) => (
            <Chip key={t} active={value.tone === t} onClick={() => set({ tone: t })}>
              {t}
            </Chip>
          ))}
        </div>
      </div>
      <div>
        <Label hint="необов'язково">Кольори бренду</Label>
        <Input value={value.brand_colors} onChange={(e) => set({ brand_colors: e.target.value })} placeholder="Напр. темно-синій, золотий, білий" />
      </div>
      <div>
        <Label hint="необов'язково">Конкуренти або акаунти-орієнтири</Label>
        <Textarea
          rows={3}
          value={value.competitors}
          onChange={(e) => set({ competitors: e.target.value })}
          placeholder="@competitor1, @competitor2 — що вам у них подобається чи ні"
        />
      </div>
    </div>
  );
}

export function emptyProfile(): ProfileInput {
  return {
    full_name: "",
    business_name: "",
    niche: "",
    description: "",
    audience: "",
    geography: "",
    goals: [],
    tone: "",
    content_language: "uk",
    competitors: "",
    brand_colors: "",
    instagram: "",
    facebook: "",
    tiktok: "",
    telegram: "",
    youtube: "",
    linkedin: "",
    website: "",
  };
}
