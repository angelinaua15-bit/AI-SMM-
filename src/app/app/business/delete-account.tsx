"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";

/** Danger zone: permanently delete the whole account (required by Meta's data deletion rules). */
export function DeleteAccount({ email }: { email: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    const typed = window.prompt(
      `Буде видалено акаунт ${email}, усі бізнеси, чати, матеріали, фото, відео й календар. Це не можна скасувати.\n\nЩоб підтвердити, введіть слово ВИДАЛИТИ`,
    );
    if (typed?.trim().toUpperCase() !== "ВИДАЛИТИ") return;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/account", { method: "DELETE" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error || "Не вдалося видалити акаунт");
      setBusy(false);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <section className="mt-14 rounded-2xl border border-red-500/25 p-5 md:p-6">
      <h2 className="text-lg font-semibold text-white">Видалити акаунт</h2>
      <p className="mt-1 text-sm text-white/55">
        Назавжди видаляє акаунт і всі дані всіх бізнесів. Відновити їх буде неможливо.
      </p>
      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
      <button
        onClick={run}
        disabled={busy}
        className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-500/40 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
      >
        <Trash2 className="size-4" /> {busy ? "Видаляю…" : "Видалити акаунт"}
      </button>
    </section>
  );
}
