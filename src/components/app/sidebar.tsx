"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  Images,
  LogOut,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

type Conv = { id: string; title: string; updated_at: string };

function groupByDate(list: Conv[]) {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const groups: Record<string, Conv[]> = { Сьогодні: [], Вчора: [], "Останні 7 днів": [], Раніше: [] };
  for (const c of list) {
    const t = new Date(c.updated_at).getTime();
    if (t >= startToday) groups["Сьогодні"].push(c);
    else if (t >= startToday - 864e5) groups["Вчора"].push(c);
    else if (t >= startToday - 7 * 864e5) groups["Останні 7 днів"].push(c);
    else groups["Раніше"].push(c);
  }
  return Object.entries(groups).filter(([, v]) => v.length);
}

export function Sidebar({
  conversations,
  business,
  niche,
  email,
}: {
  conversations: Conv[];
  business: string;
  niche: string;
  email: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  // The drawer remembers the page it was opened on, so it closes itself after navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (v: boolean) => setOpenOn(v ? pathname : null);
  const [creating, setCreating] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);

  async function newChat() {
    setCreating(true);
    const res = await fetch("/api/conversations", { method: "POST" });
    const json = await res.json();
    setCreating(false);
    if (json.conversation) {
      router.push(`/app/c/${json.conversation.id}?greet=1`);
      router.refresh();
    }
  }

  async function rename(c: Conv) {
    setMenu(null);
    const title = window.prompt("Нова назва чату", c.title);
    if (!title?.trim()) return;
    await fetch(`/api/conversations/${c.id}`, { method: "PATCH", body: JSON.stringify({ title }) });
    router.refresh();
  }

  async function remove(c: Conv) {
    setMenu(null);
    if (!window.confirm(`Видалити чат «${c.title}»? Це не можна скасувати.`)) return;
    await fetch(`/api/conversations/${c.id}`, { method: "DELETE" });
    if (pathname.includes(c.id)) router.push("/app");
    router.refresh();
  }

  const nav = [
    { href: "/app/library", label: "Медіатека", icon: Images },
    { href: "/app/business", label: "Мій бізнес", icon: Building2 },
  ];

  return (
    <>
      {/* mobile top bar */}
      <button
        onClick={() => setOpen(true)}
        className="glass fixed left-3 top-3 z-30 grid size-10 place-items-center rounded-xl md:hidden"
        aria-label="Меню"
      >
        <Menu className="size-5 text-white" />
      </button>
      {open && <div className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[290px] flex-col border-r border-white/[0.06] bg-ink-900/80 backdrop-blur-xl transition-transform md:static md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-4 pb-3 pt-5">
          <Logo href="/app" />
          <button onClick={() => setOpen(false)} className="text-white/50 md:hidden" aria-label="Закрити">
            <X className="size-5" />
          </button>
        </div>

        <div className="px-3">
          <button
            onClick={newChat}
            disabled={creating}
            className="btn-primary flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white disabled:opacity-60"
          >
            <Plus className="size-4" /> Новий чат
          </button>
          <nav className="mt-3 space-y-0.5">
            {nav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  pathname.startsWith(href) ? "bg-white/[0.07] text-white" : "text-white/60 hover:bg-white/[0.04] hover:text-white",
                )}
              >
                <Icon className="size-4" /> {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="scrollbar-thin mt-4 flex-1 overflow-y-auto px-3 pb-4">
          {conversations.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-white/35">Тут з&apos;являться ваші чати</p>
          )}
          {groupByDate(conversations).map(([label, items]) => (
            <div key={label} className="mb-4">
              <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/30">{label}</div>
              {items.map((c) => {
                const active = pathname === `/app/c/${c.id}`;
                return (
                  <div key={c.id} className="group relative">
                    <Link
                      href={`/app/c/${c.id}`}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2 pr-9 text-sm transition",
                        active ? "bg-white/[0.08] text-white" : "text-white/60 hover:bg-white/[0.04] hover:text-white",
                      )}
                    >
                      <MessageSquare className={cn("size-3.5 shrink-0", active ? "text-glow-blue" : "text-white/30")} />
                      <span className="truncate">{c.title}</span>
                    </Link>
                    <button
                      onClick={() => setMenu(menu === c.id ? null : c.id)}
                      className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-white/40 opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 data-[open=true]:opacity-100"
                      data-open={menu === c.id}
                      aria-label="Дії"
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                    {menu === c.id && (
                      <div className="glass absolute right-1 top-9 z-10 w-44 rounded-xl p-1 text-sm">
                        <button onClick={() => rename(c)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-white/80 hover:bg-white/5">
                          <Pencil className="size-3.5" /> Перейменувати
                        </button>
                        <button onClick={() => remove(c)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-red-300 hover:bg-red-500/10">
                          <Trash2 className="size-3.5" /> Видалити
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="border-t border-white/[0.06] p-3">
          <div className="glass-soft flex items-center gap-3 rounded-2xl p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-champagne/80 to-[#b48a4a] font-display text-sm text-ink-900">
              {business.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-white">{business}</div>
              <div className="truncate text-xs text-white/40">{niche || email}</div>
            </div>
            <form action="/auth/signout" method="post">
              <button className="grid size-8 place-items-center rounded-lg text-white/40 hover:bg-white/5 hover:text-white" title="Вийти" aria-label="Вийти">
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}
