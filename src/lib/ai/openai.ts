import "server-only";
import OpenAI from "openai";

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
