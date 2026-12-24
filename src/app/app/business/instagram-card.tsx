"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Loader2, Unplug } from "lucide-react";
import { cn } from "@/lib/utils";

function Instagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

type Account = { username: string | null; name: string | null; avatar_url: string | null; external_id: string };

/** Connect / show / disconnect the business's Instagram account, and pick one when several were granted. */
export function InstagramCard({
  businessId,
  account,
  message,
  ok,
  choices,
}: {
  businessId: string;
  account: Account | null;
  message?: string;
  ok?: boolean;
  choices?: Account[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function disconnect() {
    if (!window.confirm("Відключити Instagram від цього бізнесу? Публікація з mediAIlux перестане працювати, доки не підключите знову.")) return;
    setBusy("off");
    const res = await fetch(`/api/instagram?business=${businessId}`, { method: "DELETE" });
    setBusy(null);
    if (!res.ok) return setError("Не вдалося відключити");
    router.replace("/app/business");
    router.refresh();
  }

  async function choose(externalId: string) {
    setBusy(externalId);
    setError(null);
    const res = await fetch("/api/instagram/select", { method: "POST", body: JSON.stringify({ externalId }) });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) return setError(json.error || "Не вдалося зберегти");
    router.replace(`/app/business?instagram=${encodeURIComponent(`Instagram @${json.username} підключено`)}&ok=1`);
    router.refresh();
  }

  return (
    <section className="mt-10 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 md:p-6">
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white">
          <Instagram className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-white">Instagram</h2>
          <p className="mt-0.5 text-sm text-white/55">
            Публікуйте пости, Stories і Reels з календаря одним натиском. Потрібен професійний акаунт (Business або Creator),
            прив&apos;язаний до Facebook-сторінки.
          </p>
        </div>
      </div>

      {message && (
        <p className={cn("mt-4 rounded-xl px-4 py-3 text-sm", ok ? "bg-emerald-500/10 text-emerald-300 light:text-emerald-700" : "bg-red-500/10 text-red-500")}>
          {message}
        </p>
      )}
      {error && <p className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-500">{error}</p>}

      {choices && choices.length > 0 ? (
        <div className="mt-5 space-y-2">
          <p className="text-sm font-medium text-white/80">Який акаунт підключити до цього бізнесу?</p>
          {choices.map((c) => (
            <button
              key={c.external_id}
              onClick={() => choose(c.external_id)}
              disabled={!!busy}
              className="flex w-full items-center gap-3 rounded-xl border border-white/10 p-3 text-left transition hover:border-white/25 disabled:opacity-50"
            >
              {c.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.avatar_url} alt="" className="size-9 rounded-full object-cover" />
              ) : (
                <span className="size-9 rounded-full bg-white/10" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-white">@{c.username}</span>
                <span className="block truncate text-xs text-white/45">{c.name}</span>
              </span>
              {busy === c.external_id && <Loader2 className="size-4 animate-spin text-white/60" />}
            </button>
          ))}
        </div>
      ) : account ? (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 p-3">
          {account.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={account.avatar_url} alt="" className="size-10 rounded-full object-cover" />
          ) : (
            <span className="size-10 rounded-full bg-white/10" />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
              @{account.username} <Check className="size-4 text-emerald-400" />
            </div>
            <div className="truncate text-xs text-white/45">{account.name} · підключено</div>
          </div>
          <a href={`/api/instagram/connect?business=${businessId}`} className="rounded-lg px-3 py-2 text-[13px] font-medium text-white/70 hover:bg-white/5 hover:text-white">
            Змінити
          </a>
          <button onClick={disconnect} disabled={!!busy} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium text-red-500 hover:bg-red-500/10">
            {busy === "off" ? <Loader2 className="size-4 animate-spin" /> : <Unplug className="size-4" />} Відключити
          </button>
        </div>
      ) : (
        <a
          href={`/api/instagram/connect?business=${businessId}`}
          className="btn-primary mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
        >
          <Instagram className="size-4" /> Підключити Instagram
        </a>
      )}
    </section>
  );
}
