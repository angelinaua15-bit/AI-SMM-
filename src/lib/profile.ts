import { SOCIALS } from "@/lib/utils";

export type ProfileInput = {
  full_name?: string;
  business_name: string;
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
  "full_name", "business_name", "niche", "description", "audience", "geography",
  "tone", "content_language", "competitors", "brand_colors",
  ...SOCIALS.map((s) => s.key),
] as const;

/** Keeps only known fields, trims them and caps their length. */
export function cleanProfile(input: Partial<ProfileInput>) {
  const out: Record<string, unknown> = {};
  for (const k of TEXT_KEYS) {
    const v = (input as Record<string, unknown>)[k];
    if (typeof v === "string") out[k] = v.trim().slice(0, 2000) || null;
  }
  out.goals = Array.isArray(input.goals) ? input.goals.filter((g) => typeof g === "string").slice(0, 10) : [];
  if (!out.content_language) out.content_language = "uk";
  return out;
}
