import "server-only";
import type OpenAI from "openai";
import type { SupabaseClient } from "@supabase/supabase-js";
import { openai, IMAGE_MODEL } from "@/lib/ai/openai";
import { uploadToStorage } from "@/lib/storage";
import { createKlingVideo, klingConfigured, KLING_MODEL } from "@/lib/kling";
import type { Attachment } from "@/lib/utils";

export const TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "generate_image",
      description: "Генерує фото або графіку для соцмереж (пост, карусель, Stories, обкладинка).",
      parameters: {
        type: "object",
        properties: {
          prompt: { type: "string", description: "Детальний промпт англійською." },
          aspect_ratio: { type: "string", enum: ["1:1", "4:5", "9:16", "16:9"] },
          count: { type: "integer", minimum: 1, maximum: 4, description: "Кількість варіантів (для каруселі — кілька)." },
        },
        required: ["prompt", "aspect_ratio"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "generate_video",
      description: "Створює коротке відео для Reels/TikTok/Stories через Kling AI. Генерується у фоні 1–5 хвилин.",
      parameters: {
        type: "object",
        properties: {
          prompt: { type: "string", description: "Детальний опис сцени, руху камери, світла англійською." },
          aspect_ratio: { type: "string", enum: ["9:16", "1:1", "16:9"] },
          duration: { type: "integer", minimum: 3, maximum: 15, description: "Тривалість у секундах." },
          image_url: { type: "string", description: "Необов'язково: URL фото, яке треба оживити." },
        },
        required: ["prompt", "aspect_ratio"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_content_plan",
      description: "Створює контент-план, який показується клієнту як таблиця.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                day: { type: "string", description: "Напр. «Пн, 15.12»" },
                platform: { type: "string" },
                format: { type: "string", description: "Пост / Карусель / Reels / Stories" },
                topic: { type: "string" },
                hook: { type: "string", description: "Перше речення або хук" },
                goal: { type: "string", description: "Охоплення / залучення / продаж / довіра" },
              },
              required: ["day", "platform", "format", "topic"],
            },
          },
        },
        required: ["title", "items"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "write_post",
      description: "Готовий пост для публікації: підпис, хештеги, ідея візуалу.",
      parameters: {
        type: "object",
        properties: {
          platform: { type: "string" },
          format: { type: "string" },
          caption: { type: "string", description: "Повний текст підпису із закликом до дії." },
          hashtags: { type: "array", items: { type: "string" } },
          visual_idea: { type: "string" },
          best_time: { type: "string" },
        },
        required: ["platform", "format", "caption", "hashtags"],
      },
    },
  },
];

/** Same tools in the Responses API format. */
export const RESPONSE_TOOLS: OpenAI.Responses.FunctionTool[] = TOOLS.map((t) => {
  const fn = (t as OpenAI.Chat.Completions.ChatCompletionFunctionTool).function;
  return {
    type: "function",
    name: fn.name,
    description: fn.description ?? null,
    parameters: (fn.parameters ?? {}) as Record<string, unknown>,
    strict: false,
  };
});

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

type Ctx = { supabase: SupabaseClient; userId: string; conversationId: string };

/** Runs one tool call. Returns attachments for the UI and a short text result for the model. */
export async function runTool(
  name: string,
  rawArgs: string,
  ctx: Ctx,
): Promise<{ attachments: Attachment[]; result: string }> {
  let args: Record<string, unknown> = {};
  try {
    args = JSON.parse(rawArgs || "{}");
  } catch {
    return { attachments: [], result: "Помилка: некоректні аргументи інструмента." };
  }

  try {
    switch (name) {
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
        const att: Attachment = {
          kind: "post",
          platform: String(args.platform || "Instagram"),
          format: String(args.format || "Пост"),
          caption: String(args.caption || ""),
          hashtags: Array.isArray(args.hashtags) ? (args.hashtags as string[]) : [],
          visual_idea: args.visual_idea ? String(args.visual_idea) : undefined,
          best_time: args.best_time ? String(args.best_time) : undefined,
        };
        return { attachments: [att], result: "Пост показано клієнту з кнопкою копіювання." };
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

async function generateImages(args: Record<string, unknown>, { supabase, userId, conversationId }: Ctx) {
  const prompt = String(args.prompt || "");
  const ratio = String(args.aspect_ratio || "1:1");
  const count = Math.min(Math.max(Number(args.count || 1), 1), 4);

  const used = await usedToday(supabase, userId, "image");
  if (used + count > DAILY_IMAGE_LIMIT) {
    throw new Error(`Денний ліміт зображень вичерпано (${DAILY_IMAGE_LIMIT}). Спробуйте завтра.`);
  }

  const res = await openai().images.generate({
    model: IMAGE_MODEL,
    prompt,
    n: count,
    size: SIZE[ratio] || "1024x1024",
    quality: (process.env.OPENAI_IMAGE_QUALITY as "medium") || "medium",
    output_format: "webp",
  });

  const attachments: Attachment[] = [];
  for (const img of res.data ?? []) {
    if (!img.b64_json) continue;
    const url = await uploadToStorage(userId, Buffer.from(img.b64_json, "base64"), "webp", "image/webp");
    const { data: gen } = await supabase
      .from("generations")
      .insert({
        user_id: userId,
        conversation_id: conversationId,
        kind: "image",
        provider: "openai",
        model: IMAGE_MODEL,
        prompt,
        status: "succeeded",
        url,
        aspect_ratio: ratio,
      })
      .select("id")
      .single();
    attachments.push({ kind: "image", url, prompt, generationId: gen?.id, source: "generated" });
  }
  if (!attachments.length) throw new Error("Модель не повернула зображення.");
  return {
    attachments,
    result: `Згенеровано ${attachments.length} зображ. і показано клієнту. URL: ${attachments
      .map((a) => (a.kind === "image" ? a.url : ""))
      .join(", ")}`,
  };
}

async function generateVideo(
  args: Record<string, unknown>,
  { supabase, userId, conversationId }: Ctx,
): Promise<{ attachments: Attachment[]; result: string }> {
  if (!klingConfigured()) throw new Error("Генерацію відео ще не підключено (немає ключа Kling AI).");
  const prompt = String(args.prompt || "");
  const aspectRatio = String(args.aspect_ratio || "9:16");

  const used = await usedToday(supabase, userId, "video");
  if (used >= DAILY_VIDEO_LIMIT) {
    throw new Error(`Денний ліміт відео вичерпано (${DAILY_VIDEO_LIMIT}). Спробуйте завтра.`);
  }

  const task = await createKlingVideo({
    prompt,
    aspectRatio,
    duration: Number(args.duration || 5),
    imageUrl: args.image_url ? String(args.image_url) : undefined,
  });

  const { data: gen, error } = await supabase
    .from("generations")
    .insert({
      user_id: userId,
      conversation_id: conversationId,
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
