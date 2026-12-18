import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { uploadToStorage } from "@/lib/storage";
import { describeImage } from "@/lib/ai/openai";

export const maxDuration = 60;

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/**
 * Adds a material to a business.
 * multipart/form-data with `file` (+ optional `title`) → photo;
 * JSON { title, content } → text (about the company, prices, cases, tone…).
 */
export async function POST(req: Request) {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("profiles").select("active_business_id").eq("id", user.id).single();
  const businessId = profile?.active_business_id;
  if (!businessId) return NextResponse.json({ error: "Спочатку створіть бізнес" }, { status: 400 });

  const type = req.headers.get("content-type") || "";
  if (type.includes("multipart/form-data")) {
    const form = await req.formData();
    const file = form.get("file");
    const title = String(form.get("title") || "").trim().slice(0, 200);
    if (!(file instanceof File)) return NextResponse.json({ error: "Файл не знайдено" }, { status: 400 });
    const ext = TYPES[file.type];
    if (!ext) return NextResponse.json({ error: "Підтримуються JPG, PNG, WEBP" }, { status: 400 });
    if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Максимум 10 МБ" }, { status: 400 });
    try {
      const url = await uploadToStorage(user.id, await file.arrayBuffer(), ext, file.type, "materials");
      // The AI looks at the photo once and writes what it shows, so it can pick the right photo later
      const description = await describeImage(url);
      const { data, error } = await supabase
        .from("materials")
        .insert({
          user_id: user.id,
          business_id: businessId,
          kind: "image",
          title: title || file.name.replace(/\.[^.]+$/, ""),
          content: description,
          url,
        })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return NextResponse.json({ material: data });
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: 500 });
    }
  }

  const body = (await req.json().catch(() => ({}))) as { title?: string; content?: string };
  const content = body.content?.trim();
  if (!content) return NextResponse.json({ error: "Додайте текст" }, { status: 400 });
  const { data, error } = await supabase
    .from("materials")
    .insert({
      user_id: user.id,
      business_id: businessId,
      kind: "text",
      title: body.title?.trim().slice(0, 200) || "Нотатка",
      content: content.slice(0, 20000),
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ material: data });
}
