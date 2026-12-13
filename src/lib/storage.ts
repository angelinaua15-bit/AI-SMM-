import "server-only";
import { createClient, createServiceClient } from "@/lib/supabase/server";

const BUCKET = "media";

/**
 * Uploads to the public `media` bucket under `<userId>/…`.
 * Uses the service-role key when it is set; otherwise the signed-in user's session,
 * which storage policies allow for the user's own folder.
 */
async function storageClient() {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY) {
    return createServiceClient();
  }
  return createClient();
}

export async function uploadToStorage(
  userId: string,
  data: ArrayBuffer | Buffer | Uint8Array,
  ext: string,
  contentType: string,
  folder = "generated",
): Promise<string> {
  const client = await storageClient();
  const path = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await client.storage.from(BUCKET).upload(path, data, {
    contentType,
    upsert: false,
  });
  if (error) throw new Error(`Storage: ${error.message}`);
  return client.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function uploadFromUrl(userId: string, url: string, ext: string, contentType: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Не вдалося завантажити файл (${res.status})`);
  const buf = await res.arrayBuffer();
  return uploadToStorage(userId, buf, ext, contentType);
}
