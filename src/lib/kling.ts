import "server-only";
import { SignJWT } from "jose";

/**
 * Kling AI video generation (Kling Open Platform).
 * Auth: either KLING_API_KEY (new standard) or KLING_ACCESS_KEY + KLING_SECRET_KEY (legacy JWT).
 * Docs: https://kling.ai/document-api
 */
const BASE = process.env.KLING_API_BASE || "https://api-singapore.klingai.com";
export const KLING_MODEL = process.env.KLING_MODEL || "kling-4.0";

async function authHeader(): Promise<string> {
  if (process.env.KLING_API_KEY) return `Bearer ${process.env.KLING_API_KEY}`;
  const ak = process.env.KLING_ACCESS_KEY;
  const sk = process.env.KLING_SECRET_KEY;
  if (!ak || !sk) throw new Error("Kling не налаштовано: додайте KLING_API_KEY у змінні середовища.");
  const now = Math.floor(Date.now() / 1000);
  const token = await new SignJWT({ iss: ak, exp: now + 1800, nbf: now - 5 })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .sign(new TextEncoder().encode(sk));
  return `Bearer ${token}`;
}

export function klingConfigured() {
  return Boolean(process.env.KLING_API_KEY || (process.env.KLING_ACCESS_KEY && process.env.KLING_SECRET_KEY));
}

type CreateResult = { id: string; status: string };

export async function createKlingVideo(opts: {
  prompt: string;
  aspectRatio?: string;
  duration?: number;
  imageUrl?: string;
}): Promise<CreateResult> {
  const settings: Record<string, unknown> = {
    resolution: process.env.KLING_RESOLUTION || "1080p",
    duration: Math.min(Math.max(Math.round(opts.duration ?? 5), 3), 15),
  };
  let path: string;
  let body: Record<string, unknown>;
  if (opts.imageUrl) {
    path = `/image-to-video/${KLING_MODEL}`;
    body = {
      contents: [
        { type: "first_frame", url: opts.imageUrl },
        { type: "prompt", text: opts.prompt },
      ],
      settings,
    };
  } else {
    path = `/text-to-video/${KLING_MODEL}`;
    settings.aspect_ratio = opts.aspectRatio || "9:16";
    body = { prompt: opts.prompt, settings };
  }

  const res = await fetch(BASE + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: await authHeader() },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || (json.code !== undefined && json.code !== 0) || !json.data?.id) {
    throw new Error(`Kling: ${json.message || res.statusText || "не вдалося створити відео"}`);
  }
  return { id: json.data.id, status: json.data.status };
}

export async function getKlingTask(id: string): Promise<{
  status: "submitted" | "processing" | "succeeded" | "failed";
  videoUrl?: string;
  message?: string;
}> {
  const res = await fetch(`${BASE}/tasks?task_ids=${encodeURIComponent(id)}`, {
    headers: { Authorization: await authHeader() },
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || (json.code !== undefined && json.code !== 0)) {
    throw new Error(`Kling: ${json.message || res.statusText}`);
  }
  const task = Array.isArray(json.data) ? json.data[0] : json.data;
  if (!task) return { status: "processing" };
  const video = (task.outputs || []).find((o: { type?: string }) => o.type === "video");
  return { status: task.status, videoUrl: video?.url, message: task.message };
}
