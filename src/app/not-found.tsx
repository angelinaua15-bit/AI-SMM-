import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-aurora px-6 text-center">
      <div>
        <div className="font-display text-7xl text-gradient">404</div>
        <p className="mt-4 text-white/60">Такої сторінки немає або чат було видалено.</p>
        <Link href="/app" className="btn-primary mt-8 inline-flex h-11 items-center rounded-xl px-5 text-sm font-semibold text-white">
          На головну
        </Link>
      </div>
    </main>
  );
}
