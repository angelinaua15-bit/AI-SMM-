import sharp from "sharp";
import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { instagramFor } from "@/lib/instagram";
import { metaConfigured, publishToInstagram, type PublishKind } from "@/lib/meta";
import { isOwnStorageUrl } from "@/lib/ai/openai";
import { uploadToStorage } from "@/lib/storage";

export const maxDuration = 300;

/** Instagram takes JPEG only, feed photos between 4:5 and 1.91:1, stories 9:16. */
async function toInstagramJpeg(url: string, kind: PublishKind, userId: string) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error("Не вдалося завантажити фото поста");
  const img = sharp(Buffer.from(await res.arrayBuffer())).rotate();
  const meta = await img.metadata();
  const w = meta.width || 1080;
  const h = meta.height || 1350;
  let pipeline = img;
  if (kind === "story") pipeline = img.resize(1080, 1920, { fit: "cover" });
  else if (h / w > 1.25) pipeline = img.resize(1080, 1350, { fit: "cover" });
  else if (w / h > 1.91) pipeline = img.resize(1080, 566, { fit: "cover" });
  else if (w > 1440) pipeline = img.resize(1440);
  const jpeg = await pipeline.flatten({ background: "#ffffff" }).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  return uploadToStorage(userId, jpeg, "jpg", "image/jpeg", "instagram");
}

export async function POST(req: NextRequest) {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!metaConfigured()) return NextResponse.json({ error: "Публікацію в Instagram ще не налаштовано." }, { status: 503 });

  const { itemId, kind: forced } = (await req.json().catch(() => ({}))) as { itemId?: string; kind?: PublishKind };
  const { data: item } = await supabase
    .from("calendar_items")
    .select("id, business_id, format, platform, caption, image_url, video_url, status")
    .eq("id", itemId || "")
    .single();
  if (!item) return NextResponse.json({ error: "Запис не знайдено" }, { status: 404 });

  const ig = await instagramFor(item.business_id, user.id);
  if (!ig) return NextResponse.json({ error: "Спершу підключіть Instagram у «Профілі бізнесу»." }, { status: 400 });

  const fmt = `${item.format} ${item.platform}`;
  const kind: PublishKind =
    forced || (item.video_url ? "reel" : /stor|сторіс|сторіз/i.test(fmt) ? "story" : "image");

  try {
    let mediaUrl: string;
    if (kind === "reel") {
      if (!item.video_url) throw new Error("Для Reels потрібне відео. Додайте його в чаті й збережіть у календар.");
      mediaUrl = item.video_url;
    } else {
      if (!item.image_url) throw new Error("Спершу додайте фото до поста.");
      if (!isOwnStorageUrl(item.image_url)) throw new Error("Фото має бути з медіатеки mediAIlux. Завантажте його ще раз.");
      mediaUrl = await toInstagramJpeg(item.image_url, kind, user.id);
    }

    const result = await publishToInstagram({ igId: ig.igId, token: ig.token, kind, mediaUrl, caption: item.caption || "" });
    await supabase
      .from("calendar_items")
      .update({
        status: "published",
        published_at: new Date().toISOString(),
        external_media_id: result.mediaId,
        external_permalink: result.permalink,
        publish_error: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);
    return NextResponse.json({ ok: true, permalink: result.permalink, username: ig.username });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Не вдалося опублікувати";
    await supabase.from("calendar_items").update({ publish_error: message }).eq("id", item.id);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
