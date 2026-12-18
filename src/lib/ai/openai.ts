import "server-only";
import OpenAI, { toFile } from "openai";

let client: OpenAI | null = null;

export function openai() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI не налаштовано: додайте OPENAI_API_KEY у змінні середовища.");
  }
  client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

export const TEXT_MODEL = process.env.OPENAI_TEXT_MODEL || "gpt-6.1-sol";
export const FAST_MODEL = process.env.OPENAI_FAST_MODEL || TEXT_MODEL;
export const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2";

/**
 * Reasoning effort for the text model; "off" sends no reasoning setting at all.
 * Deep mode («Думати довше») raises it for analysis and strategy.
 */
export function reasoning(deep?: boolean): OpenAI.Responses.ResponseCreateParams["reasoning"] {
  const effort = (process.env.OPENAI_REASONING_EFFORT || "low").toLowerCase();
  if (effort === "off") return undefined;
  if (deep) return { effort: (process.env.OPENAI_DEEP_REASONING_EFFORT || "high") as OpenAI.ReasoningEffort };
  return { effort: effort as OpenAI.ReasoningEffort };
}

/** Only files from our own storage may be sent to the image model as references. */
export function isOwnStorageUrl(url: string) {
  try {
    const u = new URL(url);
    const own = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "");
    return u.protocol === "https:" && u.hostname === own.hostname && u.pathname.includes("/storage/v1/object/public/");
  } catch {
    return false;
  }
}

export async function urlToFile(url: string, name: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Не вдалося завантажити фото-референс (${res.status})`);
  const type = res.headers.get("content-type") || "image/png";
  const ext = type.includes("webp") ? "webp" : type.includes("jpeg") || type.includes("jpg") ? "jpg" : "png";
  return toFile(await res.arrayBuffer(), `${name}.${ext}`, { type });
}

/**
 * A short Ukrainian description of a business photo, so the AI can pick the right
 * photo for a post or grid tile later. Returns null if vision is unavailable.
 */
export async function describeImage(url: string): Promise<string | null> {
  if (!process.env.OPENAI_API_KEY) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const res = await openai().responses.create(
      {
        model: FAST_MODEL,
        reasoning: reasoning(false),
        max_output_tokens: 600,
        input: [
          {
            role: "user",
            content: [
              {
                type: "input_text",
                text:
                  "Ти — SMM-фоторедактор. Опиши це фото бізнесу українською для внутрішнього каталогу, 1–2 речення (до 220 символів): що зображено, кольори й світло, настрій, і для якого контенту найкраще підходить (пост, Stories, Reels-обкладинка, карусель). Без вступу.",
              },
              { type: "input_image", image_url: url, detail: "low" },
            ],
          },
        ],
      },
      { signal: controller.signal },
    );
    const text = res.output_text?.trim();
    return text ? text.slice(0, 400) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
