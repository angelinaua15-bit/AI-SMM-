import { MaterialsManager } from "./manager";
import { MobileMenuButton } from "@/components/app/sidebar";
import { getWorkspace } from "@/lib/workspace";
import type { Material } from "@/lib/utils";

export const metadata = { title: "Матеріали" };

export default async function MaterialsPage() {
  const { supabase, active } = await getWorkspace();
  const { data } = await supabase
    .from("materials")
    .select("*")
    .eq("business_id", active.id)
    .order("created_at", { ascending: false });

  return (
    <div className="scrollbar-thin flex-1 overflow-y-auto">
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
        <div className="flex items-center gap-3">
          <MobileMenuButton />
          <h1 className="text-3xl font-semibold tracking-[-0.035em] text-white md:text-4xl">Матеріали</h1>
        </div>
        <p className="mt-2 max-w-2xl text-white/50">
          Ваші реальні фото й тексти для <span className="text-white">{active.name}</span>. AI спершу використовує їх, коли
          пише пости, будує сітку профілю чи наповнює сторінку, а генерує нове лише тоді, коли потрібного немає.
        </p>
        <MaterialsManager key={active.id} initial={(data ?? []) as Material[]} />
      </div>
    </div>
  );
}
