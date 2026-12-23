"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { AudienceFields, BusinessFields, SocialFields, StyleFields } from "@/components/profile-fields";
import type { ProfileInput } from "@/lib/profile";
import { cn } from "@/lib/utils";

const TABS = [
  { k: "business", l: "Бізнес", C: BusinessFields },
  { k: "audience", l: "Аудиторія і цілі", C: AudienceFields },
  { k: "socials", l: "Соцмережі", C: SocialFields },
  { k: "style", l: "Стиль бренду", C: StyleFields },
] as const;

export function BusinessForm({
  id,
  initial,
  email,
  canDelete,
}: {
  id: string;
  initial: ProfileInput;
  email: string;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const Fields = TABS[tab].C;

  async function save() {
    setError(null);
    setPending(true);
    try {
      const res = await fetch(`/api/businesses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ business: value }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Не вдалося зберегти");
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Помилка з'єднання");
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Видалити бізнес «${value.name}» разом з усіма його чатами й матеріалами? Це не можна скасувати.`)) return;
    const res = await fetch(`/api/businesses/${id}`, { method: "DELETE" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setError(json.error || "Не вдалося видалити");
    router.push("/app");
    router.refresh();
  }

  return (
    <div className="glass ring-gradient mt-6 rounded-[28px] p-5 md:p-8">
      <div className="scrollbar-thin -mx-1 flex gap-1 overflow-x-auto px-1">
        {TABS.map((t, i) => (
          <button
            key={t.k}
            onClick={() => setTab(i)}
            className={cn(
              "shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition",
              tab === i ? "bg-white/10 text-white" : "text-white/50 hover:text-white",
            )}
          >
            {t.l}
          </button>
        ))}
      </div>
      <div className="mt-8" key={tab}>
        <Fields value={value} onChange={setValue} />
      </div>
      {error && <div className="mt-6 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200 light:text-red-700">{error}</div>}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-6">
        <div className="flex items-center gap-4">
          <span className="text-sm text-white/40">{email}</span>
          {canDelete && (
            <button onClick={remove} className="inline-flex items-center gap-1.5 text-sm font-medium text-red-300/80 light:text-red-700 hover:text-red-300 light:hover:text-red-700">
              <Trash2 className="size-4" /> Видалити бізнес
            </button>
          )}
        </div>
        <Button onClick={save} loading={pending} size="lg" variant="light" className="rounded-2xl">
          {saved ? <Check className="size-4" /> : null}
          {saved ? "Збережено" : "Зберегти зміни"}
        </Button>
      </div>
    </div>
  );
}
