import "server-only";
import { createServiceClient } from "@/lib/supabase/server";

const BUCKET = "media";

export async function uploadToStorage(
  userId: string,
  data: ArrayBuffer | Buffer | Uint8Array,
  ext: string,
  contentType: string,
  folder = "generated",
): Promise<string> {
  const admin = createServiceClient();
  const path = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await admin.storage.from(BUCKET).upload(path, data, {
    contentType,
    upsert: false,
  });
  if (error) throw new Error(`Storage: ${error.message}`);
  return admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function uploadFromUrl(userId: string, url: string, ext: string, contentType: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Не вдалося завантажити файл (${res.status})`);
  const buf = await res.arrayBuffer();
  return uploadToStorage(userId, buf, ext, contentType);
}
