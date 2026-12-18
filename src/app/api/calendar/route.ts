import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { isoDate, parseDay } from "@/lib/calendar";

type Incoming = {
  day?: string;
  date?: string;
  platform?: string;
  format?: string;
  topic?: string;
  hook?: string;
  goal?: string;
  caption?: string;
  image_url?: string;
};

const str = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

/** Adds content-plan items or a post to the active business's calendar. */
export async function POST(req: Request) {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("active_business_id").eq("id", user.id).single();
  const businessId = profile?.active_business_id;
  if (!businessId) return NextResponse.json({ error: "Спочатку створіть бізнес" }, { status: 400 });

  const body = (await req.json().catch(() => ({}))) as { items?: Incoming[] };
  const today = new Date();
  let fallback = new Date(today);
  const rows = (body.items ?? []).slice(0, 60).map((it) => {
    let date = (it.date && parseDay(it.date, today)) || (it.day && parseDay(it.day, today));
    if (!date) {
      // No recognisable date — schedule one per day starting tomorrow
      fallback = new Date(fallback.getTime() + 864e5);
      date = isoDate(fallback);
    }
    return {
      user_id: user.id,
      business_id: businessId,
      date,
      platform: str(it.platform, 60) ?? "Instagram",
      format: str(it.format, 60) ?? "Пост",
      topic: str(it.topic, 500) ?? str(it.caption, 120) ?? "Публікація",
      hook: str(it.hook, 500),
      goal: str(it.goal, 120),
      caption: str(it.caption, 5000),
      image_url: typeof it.image_url === "string" && it.image_url.startsWith("https://") ? it.image_url : null,
    };
  });
  if (!rows.length) return NextResponse.json({ error: "Немає що додати" }, { status: 400 });

  const { data, error } = await supabase.from("calendar_items").insert(rows).select("id, date");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const first = data?.map((d) => d.date).sort()[0];
  return NextResponse.json({ ok: true, count: data?.length ?? 0, month: first?.slice(0, 7) });
}
