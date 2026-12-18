import { SOCIALS } from "@/lib/utils";

/** The editable fields of a business, as the forms hold them. */
export type ProfileInput = {
  name: string;
  niche: string;
  description: string;
  audience: string;
  geography: string;
  goals: string[];
  tone: string;
  content_language: string;
  competitors: string;
  brand_colors: string;
} & Partial<Record<(typeof SOCIALS)[number]["key"], string>>;

const TEXT_KEYS = [
  "name", "niche", "description", "audience", "geography",
  "tone", "content_language", "competitors", "brand_colors",
  ...SOCIALS.map((s) => s.key),
] as const;

/** Keeps only known fields, trims them and caps their length. */
export function cleanBusiness(input: Partial<ProfileInput>) {
  const out: Record<string, unknown> = {};
  for (const k of TEXT_KEYS) {
    const v = (input as Record<string, unknown>)[k];
    if (typeof v === "string") out[k] = v.trim().slice(0, 3000) || null;
  }
  out.goals = Array.isArray(input.goals) ? input.goals.filter((g) => typeof g === "string").slice(0, 10) : [];
  if (!out.content_language) out.content_language = "uk";
  if (!out.name) out.name = "Мій бізнес";
  return out;
}

export function emptyBusiness(): ProfileInput {
  return {
    name: "",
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

export function businessToInput(b: Record<string, unknown> | null): ProfileInput {
  const base = emptyBusiness();
  if (!b) return base;
  const out = { ...base } as Record<string, unknown>;
  for (const k of Object.keys(base)) {
    const v = b[k];
    if (k === "goals") out.goals = Array.isArray(v) ? v : [];
    else if (typeof v === "string") out[k] = v;
  }
  return out as ProfileInput;
}
