import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { APP_NAME } from "@/lib/utils";
import { LEGAL } from "@/lib/legal";

/** Footer for public pages: navigation, legal links and the business details Meta checks. */
export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-[1400px] px-5 pb-10 pt-12 text-sm text-white/45 md:px-8">
      <div className="flex flex-col gap-10 border-t border-white/[0.08] pt-10 md:flex-row md:justify-between">
        <div className="max-w-sm space-y-4">
          <Logo />
          <p className="leading-relaxed">AI-менеджер соцмереж: стратегія, пости, фото й відео для Reels в одному чаті.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-12 gap-y-2.5 sm:grid-cols-3">
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-white/30">Продукт</div>
            <Link href="/#features" className="block hover:text-white">Можливості</Link>
            <Link href="/#faq" className="block hover:text-white">Питання</Link>
            <Link href="/login" className="block hover:text-white">Увійти</Link>
          </div>
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-white/30">Документи</div>
            <Link href="/privacy" className="block hover:text-white">Політика конфіденційності</Link>
            <Link href="/terms" className="block hover:text-white">Умови користування</Link>
            <Link href="/data-deletion" className="block hover:text-white">Видалення даних</Link>
          </div>
          <div className="col-span-2 space-y-2.5 sm:col-span-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-white/30">Контакти</div>
            <Link href="/contacts" className="block hover:text-white">Контакти й реквізити</Link>
            <a href={`tel:${LEGAL.phone}`} className="block hover:text-white">{LEGAL.phone}</a>
            <a href={`mailto:${LEGAL.email}`} className="block hover:text-white">{LEGAL.email}</a>
          </div>
        </div>
      </div>
      <div className="mt-10 flex flex-col gap-2 text-xs leading-relaxed text-white/35 md:flex-row md:justify-between">
        <span>
          © {new Date().getFullYear()} {APP_NAME} · {LEGAL.nameEn} ({LEGAL.nameUa})
        </span>
        <span>{LEGAL.address}</span>
      </div>
    </footer>
  );
}
