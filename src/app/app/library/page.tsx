import Link from "next/link";
import { Download, Images, Loader2 } from "lucide-react";
import { MobileMenuButton } from "@/components/app/sidebar";
import { getWorkspace } from "@/lib/workspace";

export const metadata = { title: "Медіатека" };

export default async function LibraryPage({ searchParams }: PageProps<"/app/library">) {
  const { type } = await searchParams;
  const { supabase, active } = await getWorkspace();

  let q = supabase
    .from("generations")
    .select("id, kind, prompt, url, status, aspect_ratio, created_at, conversation_id")
    .neq("status", "failed")
    .eq("business_id", active.id)
    .order("created_at", { ascending: false })
    .limit(200);
  if (type === "image" || type === "video") q = q.eq("kind", type);
  const { data: items } = await q;

  const tabs = [
    { v: undefined, l: "Усе" },
    { v: "image", l: "Фото" },
    { v: "video", l: "Відео" },
  ];

  return (
    <div className="scrollbar-thin flex-1 overflow-y-auto">
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <MobileMenuButton />
              <h1 className="text-3xl font-semibold tracking-[-0.035em] text-white md:text-4xl">Медіатека</h1>
            </div>
            <p className="mt-2 text-white/50">Усі фото та відео, створені для {active.name}.</p>
          </div>
          <div className="glass-soft flex rounded-xl p-1">
            {tabs.map((t) => (
              <Link
                key={t.l}
                href={t.v ? `/app/library?type=${t.v}` : "/app/library"}
                className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                  type === t.v ? "bg-white/10 text-white" : "text-white/50 hover:text-white"
                }`}
              >
                {t.l}
              </Link>
            ))}
          </div>
        </div>

        {!items?.length ? (
          <div className="glass mt-10 rounded-3xl p-14 text-center">
            <Images className="mx-auto size-10 text-white/30" />
            <p className="mt-4 text-white/60">Поки що порожньо. Попросіть AI в чаті створити фото чи відео.</p>
            <Link href="/app" className="btn-light mt-6 inline-flex h-11 items-center rounded-xl px-5 text-sm font-semibold">
              Перейти в чат
            </Link>
          </div>
        ) : (
          <div className="mt-8 columns-2 gap-4 md:columns-3 lg:columns-4">
            {items.map((g) => (
              <div key={g.id} className="group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl ring-1 ring-white/10">
                {g.status === "processing" || !g.url ? (
                  <div className="skeleton grid aspect-[9/16] place-items-center">
                    <Loader2 className="size-5 animate-spin text-white/50" />
                  </div>
                ) : g.kind === "video" ? (
                  <video src={g.url} controls playsInline className="block w-full bg-black" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={g.url} alt={g.prompt} loading="lazy" className="block w-full" />
                )}
                <div className="on-media pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                  <p className="line-clamp-2 text-xs text-white/80">{g.prompt}</p>
                  <div className="pointer-events-auto mt-2 flex gap-2">
                    {g.url && (
                      <a href={g.url} download target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur hover:bg-white/25">
                        <Download className="size-3" /> Завантажити
                      </a>
                    )}
                    {g.conversation_id && (
                      <Link href={`/app/c/${g.conversation_id}`} className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur hover:bg-white/25">
                        До чату
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
