import { LandingNav } from "@/components/landing/nav";
import { SiteFooter } from "@/components/site-footer";
import { LEGAL } from "@/lib/legal";

/** Shared layout for the legal / contact pages: readable column, last-updated date. */
export function LegalPage({ title, en, children }: { title: string; en?: string; children: React.ReactNode }) {
  return (
    <main className="min-h-dvh bg-ink-950">
      <LandingNav />
      <article className="mx-auto max-w-3xl px-5 pb-20 pt-32 md:pt-40">
        <h1 className="text-4xl font-semibold tracking-[-0.04em] text-white md:text-5xl">{title}</h1>
        {en && <p className="mt-2 text-lg text-white/45">{en}</p>}
        <p className="mt-4 text-sm text-white/40">Оновлено / Last updated: {LEGAL.updated}</p>
        <div className="legal mt-10">{children}</div>
      </article>
      <SiteFooter />
    </main>
  );
}

export function Details() {
  return (
    <dl className="grid gap-x-8 gap-y-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 text-[15px] sm:grid-cols-[180px_1fr]">
      <dt className="text-white/45">Legal name</dt>
      <dd className="font-semibold text-white">{LEGAL.nameEn}</dd>
      <dt className="text-white/45">Назва</dt>
      <dd className="text-white">{LEGAL.nameUa}</dd>
      <dt className="text-white/45">Form / Форма</dt>
      <dd className="text-white">{LEGAL.entity}</dd>
      <dt className="text-white/45">Address / Адреса</dt>
      <dd className="text-white">{LEGAL.address}</dd>
      <dt className="text-white/45">Phone / Телефон</dt>
      <dd>
        <a href={`tel:${LEGAL.phone}`} className="text-white underline-offset-4 hover:underline">{LEGAL.phone}</a>
      </dd>
      <dt className="text-white/45">Email</dt>
      <dd>
        <a href={`mailto:${LEGAL.email}`} className="text-white underline-offset-4 hover:underline">{LEGAL.email}</a>
      </dd>
    </dl>
  );
}
