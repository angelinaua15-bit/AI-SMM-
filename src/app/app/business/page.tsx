import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { BusinessForm } from "./form";
import type { ProfileInput } from "@/lib/profile";
import type { Profile } from "@/lib/utils";

export const metadata = { title: "Мій бізнес" };

export default async function BusinessPage() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>();

  const since = new Date();
  since.setDate(1);
  since.setHours(0, 0, 0, 0);
  const [{ count: images }, { count: videos }, { count: chats }] = await Promise.all([
    supabase.from("generations").select("id", { count: "exact", head: true }).eq("kind", "image").gte("created_at", since.toISOString()),
    supabase.from("generations").select("id", { count: "exact", head: true }).eq("kind", "video").gte("created_at", since.toISOString()),
    supabase.from("conversations").select("id", { count: "exact", head: true }),
  ]);

  const initial: ProfileInput = {
    full_name: p?.full_name || "",
    business_name: p?.business_name || "",
    niche: p?.niche || "",
    description: p?.description || "",
    audience: p?.audience || "",
    geography: p?.geography || "",
    goals: p?.goals || [],
    tone: p?.tone || "",
    content_language: p?.content_language || "uk",
    competitors: p?.competitors || "",
    brand_colors: p?.brand_colors || "",
    instagram: p?.instagram || "",
    facebook: p?.facebook || "",
    tiktok: p?.tiktok || "",
    telegram: p?.telegram || "",
    youtube: p?.youtube || "",
    linkedin: p?.linkedin || "",
    website: p?.website || "",
  };

  return (
    <div className="scrollbar-thin flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl px-5 py-8 pt-16 md:px-8 md:pt-10">
        <h1 className="text-4xl font-semibold tracking-[-0.035em] text-white">Мій бізнес</h1>
        <p className="mt-1 text-white/50">AI використовує ці дані в кожній відповіді. Оновлюйте їх, коли щось змінюється.</p>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            { l: "Фото цього місяця", v: images ?? 0 },
            { l: "Відео цього місяця", v: videos ?? 0 },
            { l: "Чатів усього", v: chats ?? 0 },
          ].map((s) => (
            <div key={s.l} className="glass rounded-2xl p-5">
              <div className="text-4xl font-semibold tracking-tight text-white">{s.v}</div>
              <div className="mt-1 text-sm text-white/45">{s.l}</div>
            </div>
          ))}
        </div>

        <BusinessForm initial={initial} email={user.email || ""} />
      </div>
    </div>
  );
}
