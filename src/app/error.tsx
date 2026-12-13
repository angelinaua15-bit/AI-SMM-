"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function ErrorBoundary({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[70vh] flex-1 place-items-center bg-aurora px-6 text-center">
      <div className="glass max-w-md rounded-3xl p-10">
        <h1 className="font-display text-2xl font-medium text-white">Щось пішло не так</h1>
        <p className="mt-3 text-white/55">
          Сторінку не вдалося завантажити. Спробуйте ще раз — якщо сайт щойно оновився, це допоможе.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <button
            onClick={() => (retry ? retry() : window.location.reload())}
            className="btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white"
          >
            <RotateCcw className="size-4" /> Спробувати ще раз
          </button>
          <Link href="/app" className="inline-flex h-11 items-center rounded-xl border border-white/12 px-5 text-sm font-semibold text-white/80 hover:bg-white/5">
            На головну
          </Link>
        </div>
      </div>
    </div>
  );
}
