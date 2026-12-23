import "server-only";
import type OpenAI from "openai";
import type { SupabaseClient } from "@supabase/supabase-js";
import { openai, IMAGE_MODEL, isOwnStorageUrl, urlToFile } from "@/lib/ai/openai";
import { uploadToStorage } from "@/lib/storage";
import { createKlingVideo, klingConfigured, KLING_MODEL } from "@/lib/kling";
import type { Attachment, ClarifyingQuestion, FeedTile } from "@/lib/utils";

type Params = Record<string, unknown>;
const fn = (name: string, description: string, parameters: Params): OpenAI.Responses.FunctionTool => ({
  type: "function",
  name,
  description,
  parameters,
  strict: false,
});

/** Tools the AI manager can call (Responses API format). */
export const RESPONSE_TOOLS: OpenAI.Responses.FunctionTool[] = [
  fn("ask_questions", "Показати клієнту 1–3 уточнюючі питання з варіантами відповіді. Після виклику зупинись і чекай відповіді.", {
    type: "object",
    properties: {
      intro: { type: "string", description: "Одне коротке речення, навіщо питання." },
      questions: {
        type: "array",
        minItems: 1,
        maxItems: 3,
        items: {
          type: "object",
          properties: {
            question: { type: "string" },
            options: { type: "array", minItems: 2, maxItems: 5, items: { type: "string" } },
          },
          required: ["question", "options"],
        },
      },
    },
    required: ["questions"],
  }),
  fn("fetch_page", "Прочитати сайт або публічну сторінку (Instagram, Facebook, лендинг) для аналізу.", {
    type: "object",
    properties: { url: { type: "string", description: "Повний URL або @username Instagram." } },
    required: ["url"],
  }),
  fn(
    "create_feed_grid",
    "Візуалізація профілю/сітки Instagram: шапка і 6–12 плиток у порядку, як у стрічці (перша — найновіша).",
    {
      type: "object",
      properties: {
        title: { type: "string" },
        username: { type: "string" },
        bio: { type: "string", description: "Запропонована шапка профілю." },
        notes: { type: "string", description: "1–2 речення: логіка сітки (кольори, ритм, рубрики)." },
        generate_images: { type: "boolean", description: "true — згенерувати візуали для плиток з image_prompt." },
        tiles: {
          type: "array",
          minItems: 3,
          maxItems: 12,
          items: {
            type: "object",
            properties: {
              format: { type: "string", description: "Пост / Карусель / Reels" },
              title: { type: "string", description: "Тема або текст на обкладинці, до 6 слів." },
              visual: { type: "string", description: "Опис візуалу українською." },
              image_url: { type: "string", description: "URL фото з матеріалів клієнта, якщо підходить." },
              image_prompt: { type: "string", description: "Промпт англійською для генерації, якщо немає image_url." },
              reference_image_url: { type: "string", description: "Фото з матеріалів як основа для згенерованого візуалу." },
              color: { type: "string", description: "Домінантний колір плитки, hex." },
            },
            required: ["format", "title"],
          },
        },
      },
      required: ["title", "tiles"],
    },
  ),
  fn("generate_image", "Згенерувати фото або графіку для соцмереж (пост, карусель, Stories, обкладинка).", {
    type: "object",
    properties: {
      prompt: { type: "string", description: "Детальний промпт англійською." },
      aspect_ratio: { type: "string", enum: ["1:1", "4:5", "9:16", "16:9"] },
      count: { type: "integer", minimum: 1, maximum: 4, description: "Кількість варіантів." },
      reference_image_urls: {
        type: "array",
        maxItems: 3,
        items: { type: "string" },
        description: "Фото з матеріалів клієнта (URL), щоб зберегти реальний продукт, людей чи інтер'єр у новій сцені.",
      },
    },
    required: ["prompt", "aspect_ratio"],
  }),
  fn("generate_video", "Створити коротке відео для Reels/TikTok/Stories через Kling AI (1–5 хв у фоні).", {
    type: "object",
    properties: {
      prompt: { type: "string", description: "Сцена, рух камери, світло — англійською." },
      aspect_ratio: { type: "string", enum: ["9:16", "1:1", "16:9"] },
      duration: { type: "integer", minimum: 3, maximum: 15 },
      image_url: { type: "string", description: "Необов'язково: фото, яке треба оживити (з матеріалів чи згенероване)." },
    },
    required: ["prompt", "aspect_ratio"],
  }),
  fn("create_content_plan", "Контент-план, який показується як розклад по датах.", {
    type: "object",
    properties: {
      title: { type: "string" },
      items: {
        type: "array",
        items: {
          type: "object",
          properties: {
            day: { type: "string", description: "Дата: «Пн, 21.12». Однакова для публікацій одного дня." },
            platform: { type: "string" },
            format: { type: "string", description: "Пост / Карусель / Reels / Stories" },
            topic: { type: "string" },
            hook: { type: "string" },
            goal: { type: "string" },
          },
          required: ["day", "platform", "format", "topic"],
        },
      },
    },
    required: ["title", "items"],
  }),
  fn("write_post", "Готовий пост: підпис, хештеги і ОБОВ'ЯЗКОВО візуал — фото з матеріалів (image_url) або згенероване (image_prompt).", {
    type: "object",
    properties: {
      platform: { type: "string" },
      format: { type: "string" },
      caption: { type: "string", description: "Повний текст підпису із закликом до дії." },
      hashtags: { type: "array", items: { type: "string" } },
      visual_idea: { type: "string" },
      best_time: { type: "string" },
      image_url: { type: "string", description: "URL фото з матеріалів клієнта, якщо підходить." },
      image_prompt: {
        type: "string",
        description: "Якщо немає підходящого фото: детальний промпт англійською для генерації візуалу до поста.",
      },
      reference_image_url: { type: "string", description: "Фото з матеріалів як основа для згенерованого візуалу (продукт, інтер'єр)." },
    },
    required: ["platform", "format", "caption", "hashtags"],
  }),
];

const SIZE: Record<string, string> = {
  "1:1": "1024x1024",
  "4:5": "1024x1536", // closest portrait size supported by GPT Image
  "9:16": "1024x1536",
  "16:9": "1536x1024",
};

const DAILY_IMAGE_LIMIT = Number(process.env.DAILY_IMAGE_LIMIT || 40);
const DAILY_VIDEO_LIMIT = Number(process.env.DAILY_VIDEO_LIMIT || 5);

async function usedToday(supabase: SupabaseClient, userId: string, kind: "image" | "video") {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  const { count } = await supabase
    .from("generations")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("kind", kind)
    .gte("created_at", since.toISOString());
  return count ?? 0;
}

export type ToolCtx = {
  supabase: SupabaseClient;
  userId: string;
  conversationId: string | null;
  businessId: string | null;
};

type ToolResult = { attachments: Attachment[]; result: string; stop?: boolean };

/** Runs one tool call. Returns attachments for the UI and a short text result for the model. */
export async function runTool(name: string, rawArgs: string, ctx: ToolCtx): Promise<ToolResult> {
  let args: Params = {};
  try {
    args = JSON.parse(rawArgs || "{}");
  } catch {
    return { attachments: [], result: "Помилка: некоректні аргументи інструмента." };
  }

  try {
    switch (name) {
      case "ask_questions": {
        const questions = (Array.isArray(args.questions) ? (args.questions as ClarifyingQuestion[]) : [])
          .slice(0, 3)
          .map((q) => ({
            question: String(q?.question || ""),
            options: (Array.isArray(q?.options) ? q.options : []).map(String).slice(0, 5),
          }))
          .filter((q) => q.question);
        return {
          attachments: [{ kind: "questions", intro: args.intro ? String(args.intro) : undefined, questions }],
          result: "Питання показано клієнту. Зупинись і чекай відповіді.",
          stop: true,
        };
      }
      case "fetch_page":
        return await fetchPage(String(args.url || ""));
      case "create_feed_grid":
        return await createFeedGrid(args, ctx);
      case "generate_image":
        return await generateImages(args, ctx);
      case "generate_video":
        return await generateVideo(args, ctx);
      case "create_content_plan": {
        const att: Attachment = {
          kind: "content_plan",
          title: String(args.title || "Контент-план"),
          items: Array.isArray(args.items) ? (args.items as never) : [],
        };
        return { attachments: [att], result: `Контент-план на ${att.items.length} позицій показано клієнту.` };
      }
      case "write_post": {
        let imageUrl = typeof args.image_url === "string" && args.image_url.startsWith("http") ? args.image_url : undefined;
        let note = "";
        if (!imageUrl && typeof args.image_prompt === "string" && args.image_prompt.trim()) {
          const used = await usedToday(ctx.supabase, ctx.userId, "image");
          if (used < DAILY_IMAGE_LIMIT) {
            const ratio = /stor|reel|сторіс|рілс/i.test(String(args.format || "")) ? "9:16" : "4:5";
            try {
              imageUrl = await generateOne(args.image_prompt, ratio, ctx, cleanRefs(args.reference_image_url));
            } catch {
              note = " Фото згенерувати не вдалося — клієнт може зробити це з календаря.";
            }
          } else note = " Денний ліміт фото вичерпано, пост без зображення.";
        }
        const att: Attachment = {
          kind: "post",
          platform: String(args.platform || "Instagram"),
          format: String(args.format || "Пост"),
          caption: String(args.caption || ""),
          hashtags: Array.isArray(args.hashtags) ? (args.hashtags as string[]) : [],
          visual_idea: args.visual_idea ? String(args.visual_idea) : undefined,
          best_time: args.best_time ? String(args.best_time) : undefined,
          image_url: imageUrl,
        };
        return {
          attachments: [att],
          result: `Пост показано клієнту${imageUrl ? " разом із фото" : ""}, з кнопками копіювання і «У календар».${note}`,
        };
      }
      default:
        return { attachments: [], result: `Невідомий інструмент ${name}` };
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : "Невідома помилка";
    return {
      attachments: [{ kind: "error", message }],
      result: `Помилка інструмента: ${message}. Поясни клієнту коротко і запропонуй альтернативу.`,
    };
  }
}

/* ───────────────────────── page analysis ───────────────────────── */

function normalizeUrl(raw: string) {
  const v = raw.trim();
  const handle = v.match(/^@?([a-z0-9._]{2,30})$/i);
  if (handle && (v.startsWith("@") || !v.includes("."))) return `https://www.instagram.com/${handle[1]}/`;
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

function decode(s: string) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

async function fetchPage(raw: string): Promise<ToolResult> {
  if (!raw) return { attachments: [], result: "Не вказано URL." };
  const url = normalizeUrl(raw);
  let host: string;
  try {
    const u = new URL(url);
    host = u.hostname;
    if (!/^https?:$/.test(u.protocol) || /^(localhost|127\.|0\.|10\.|192\.168\.|169\.254\.|\[)/.test(host)) throw new Error();
  } catch {
    return { attachments: [], result: "Некоректна адреса сторінки." };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; AISMMStudioBot/1.0)",
        "Accept-Language": "uk,en;q=0.8",
      },
    });
    const html = (await res.text()).slice(0, 600_000);
    const meta = (prop: string) =>
      decode(
        html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']*)["']`, "i"))?.[1] ||
          html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${prop}["']`, "i"))?.[1] ||
          "",
      );
    const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || "");
    const headings = [...html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)]
      .map((m) => decode(m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()))
      .filter(Boolean)
      .slice(0, 25);
    const text = decode(
      html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    ).slice(0, 7000);

    const social = /instagram\.com|facebook\.com|tiktok\.com/.test(host);
    const thin = text.length < 400 && !meta("og:description");
    return {
      attachments: [],
      result: [
        `URL: ${res.url || url} (HTTP ${res.status})`,
        title && `Title: ${title}`,
        meta("description") && `Meta description: ${meta("description")}`,
        meta("og:title") && `OG title: ${meta("og:title")}`,
        meta("og:description") && `OG description: ${meta("og:description")}`,
        headings.length ? `Заголовки: ${headings.join(" | ")}` : "",
        text ? `Текст сторінки (уривок): ${text}` : "",
        social && thin
          ? "Соцмережа віддала мало даних (потрібен вхід). Попроси клієнта завантажити 2–3 скріншоти профілю через 📎 для повного аналізу."
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
    };
  } catch {
    return {
      attachments: [],
      result: `Не вдалося відкрити ${url}. Попроси клієнта перевірити адресу або надіслати скріншоти сторінки.`,
    };
  } finally {
    clearTimeout(timer);
  }
}

/* ───────────────────────── images ───────────────────────── */

function cleanRefs(urls: unknown): string[] {
  return (Array.isArray(urls) ? urls : [urls])
    .filter((u): u is string => typeof u === "string" && isOwnStorageUrl(u))
    .slice(0, 3);
}

/**
 * One image. With references (the client's own photos) it uses the edit endpoint,
 * so the real product / people / interior stay recognisable in the new scene.
 */
async function generateOne(prompt: string, ratio: string, ctx: ToolCtx, refs: string[] = []): Promise<string> {
  const size = (SIZE[ratio] || "1024x1024") as "1024x1024";
  const quality = (process.env.OPENAI_IMAGE_QUALITY as "medium") || "medium";
  const res = refs.length
    ? await openai().images.edit({
        model: IMAGE_MODEL,
        image: await Promise.all(refs.map((u, i) => urlToFile(u, `reference-${i + 1}`))),
        prompt: `${prompt}\n\nKeep the real product, people and details from the reference photo(s) recognisable and accurate; create a new, polished social-media scene.`,
        n: 1,
        size,
        quality,
        input_fidelity: "high",
        output_format: "webp",
      })
    : await openai().images.generate({ model: IMAGE_MODEL, prompt, n: 1, size, quality, output_format: "webp" });
  const b64 = res.data?.[0]?.b64_json;
  if (!b64) throw new Error("Модель не повернула зображення.");
  const url = await uploadToStorage(ctx.userId, Buffer.from(b64, "base64"), "webp", "image/webp");
  await ctx.supabase.from("generations").insert({
    user_id: ctx.userId,
    business_id: ctx.businessId,
    conversation_id: ctx.conversationId,
    kind: "image",
    provider: "openai",
    model: IMAGE_MODEL,
    prompt,
    status: "succeeded",
    url,
    aspect_ratio: ratio,
  });
  return url;
}

/** One visual outside the chat (e.g. for a calendar item), with the daily limit applied. */
export async function generateVisual(prompt: string, ratio: string, ctx: ToolCtx): Promise<string> {
  const used = await usedToday(ctx.supabase, ctx.userId, "image");
  if (used >= DAILY_IMAGE_LIMIT) throw new Error(`Денний ліміт зображень вичерпано (${DAILY_IMAGE_LIMIT}). Спробуйте завтра.`);
  return generateOne(prompt, ratio, ctx);
}

async function generateImages(args: Params, ctx: ToolCtx): Promise<ToolResult> {
  const prompt = String(args.prompt || "");
  const ratio = String(args.aspect_ratio || "1:1");
  const count = Math.min(Math.max(Number(args.count || 1), 1), 4);

  const used = await usedToday(ctx.supabase, ctx.userId, "image");
  if (used + count > DAILY_IMAGE_LIMIT) {
    throw new Error(`Денний ліміт зображень вичерпано (${DAILY_IMAGE_LIMIT}). Спробуйте завтра.`);
  }
  const refs = cleanRefs(args.reference_image_urls);
  const urls = await Promise.all(Array.from({ length: count }, () => generateOne(prompt, ratio, ctx, refs)));
  return {
    attachments: urls.map((url) => ({ kind: "image" as const, url, prompt, source: "generated" as const })),
    result: `Згенеровано ${urls.length} зображ. і показано клієнту. URL: ${urls.join(", ")}`,
  };
}

/* ───────────────────────── feed grid ───────────────────────── */

type RawTile = FeedTile & { image_prompt?: string; reference_image_url?: string };

async function createFeedGrid(args: Params, ctx: ToolCtx): Promise<ToolResult> {
  const raw = (Array.isArray(args.tiles) ? args.tiles : []).slice(0, 12) as RawTile[];
  const tiles: RawTile[] = raw.map((t) => ({
    format: String(t?.format || "Пост"),
    title: String(t?.title || ""),
    visual: t?.visual ? String(t.visual) : undefined,
    image_url: typeof t?.image_url === "string" && t.image_url.startsWith("http") ? t.image_url : undefined,
    image_prompt: t?.image_prompt ? String(t.image_prompt) : undefined,
    reference_image_url: t?.reference_image_url ? String(t.reference_image_url) : undefined,
    color: typeof t?.color === "string" && /^#[0-9a-f]{3,8}$/i.test(t.color) ? t.color : undefined,
  }));

  let note = "";
  if (args.generate_images) {
    const todo = tiles.filter((t) => !t.image_url && t.image_prompt).slice(0, 9);
    const used = await usedToday(ctx.supabase, ctx.userId, "image");
    const batch = todo.slice(0, Math.max(0, DAILY_IMAGE_LIMIT - used));
    const results = await Promise.allSettled(
      batch.map((t) => generateOne(t.image_prompt!, "4:5", ctx, cleanRefs(t.reference_image_url))),
    );
    results.forEach((r, i) => {
      if (r.status === "fulfilled") batch[i].image_url = r.value;
    });
    const failed = results.filter((r) => r.status === "rejected").length;
    if (todo.length > batch.length) note += ` Денний ліміт: згенеровано лише ${batch.length} з ${todo.length}.`;
    if (failed) note += ` ${failed} візуалів не вдалося згенерувати.`;
  }

  const att: Attachment = {
    kind: "feed_grid",
    title: String(args.title || "Сітка профілю"),
    username: args.username ? String(args.username).replace(/^@/, "") : undefined,
    bio: args.bio ? String(args.bio) : undefined,
    notes: args.notes ? String(args.notes) : undefined,
    tiles: tiles.map((t) => ({ format: t.format, title: t.title, visual: t.visual, image_url: t.image_url, color: t.color })),
  };
  return {
    attachments: [att],
    result: `Сітку з ${tiles.length} плиток показано клієнту.${note} Коротко поясни логіку сітки і запропонуй наступний крок.`,
  };
}

/* ───────────────────────── video ───────────────────────── */

async function generateVideo(args: Params, ctx: ToolCtx): Promise<ToolResult> {
  if (!klingConfigured()) throw new Error("Генерацію відео ще не підключено (немає ключа Kling AI).");
  const prompt = String(args.prompt || "");
  const aspectRatio = String(args.aspect_ratio || "9:16");

  const used = await usedToday(ctx.supabase, ctx.userId, "video");
  if (used >= DAILY_VIDEO_LIMIT) {
    throw new Error(`Денний ліміт відео вичерпано (${DAILY_VIDEO_LIMIT}). Спробуйте завтра.`);
  }

  const task = await createKlingVideo({
    prompt,
    aspectRatio,
    duration: Number(args.duration || 5),
    imageUrl: args.image_url ? String(args.image_url) : undefined,
  });

  const { data: gen, error } = await ctx.supabase
    .from("generations")
    .insert({
      user_id: ctx.userId,
      business_id: ctx.businessId,
      conversation_id: ctx.conversationId,
      kind: "video",
      provider: "kling",
      model: KLING_MODEL,
      prompt,
      status: "processing",
      external_id: task.id,
      aspect_ratio: aspectRatio,
    })
    .select("id")
    .single();
  if (error || !gen) throw new Error("Не вдалося зберегти задачу відео.");

  return {
    attachments: [{ kind: "video", generationId: gen.id, prompt, aspectRatio }],
    result: "Відео поставлено в чергу Kling AI; клієнт бачить картку з прогресом. Скажи, що відео буде готове за 1–5 хвилин.",
  };
}
