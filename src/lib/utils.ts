import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "AI SMM Studio";

export type Attachment =
  | { kind: "image"; url: string; prompt?: string; generationId?: string; source: "generated" | "upload" }
  | { kind: "video"; generationId: string; prompt: string; aspectRatio?: string; url?: string }
  | { kind: "content_plan"; title: string; items: ContentPlanItem[] }
  | { kind: "post"; platform: string; format: string; caption: string; hashtags: string[]; visual_idea?: string; best_time?: string }
  | { kind: "error"; message: string };

export type ContentPlanItem = {
  day: string;
  platform: string;
  format: string;
  topic: string;
  hook?: string;
  goal?: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments: Attachment[];
  created_at?: string;
};

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  business_name: string | null;
  niche: string | null;
  description: string | null;
  audience: string | null;
  geography: string | null;
  goals: string[];
  tone: string | null;
  content_language: string;
  competitors: string | null;
  brand_colors: string | null;
  website: string | null;
  instagram: string | null;
  facebook: string | null;
  tiktok: string | null;
  telegram: string | null;
  youtube: string | null;
  linkedin: string | null;
  onboarded: boolean;
};

export const SOCIALS = [
  { key: "instagram", label: "Instagram", placeholder: "@yourbrand або посилання", mark: "IG" },
  { key: "facebook", label: "Facebook", placeholder: "facebook.com/yourbrand", mark: "FB" },
  { key: "tiktok", label: "TikTok", placeholder: "@yourbrand", mark: "TT" },
  { key: "telegram", label: "Telegram", placeholder: "t.me/yourchannel", mark: "TG" },
  { key: "youtube", label: "YouTube", placeholder: "youtube.com/@yourbrand", mark: "YT" },
  { key: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/company/…", mark: "in" },
  { key: "website", label: "Сайт", placeholder: "https://yourbrand.com", mark: "WWW" },
] as const;

export type SocialKey = (typeof SOCIALS)[number]["key"];
