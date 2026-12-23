"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Building2,
  CalendarDays,
  Check,
  ChevronsUpDown,
  FileText,
  Palette,
  FolderOpen,
  Images,
  LogOut,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ModeSegment, ThemeSwitcher } from "@/components/ui/theme-switcher";
import { cn } from "@/lib/utils";

type Conv = { id: string; title: string; updated_at: string; business_id: string | null };
type Biz = { id: string; name: string; niche: string | null };

const OPEN_EVENT = "sidebar:open";

/** Burger for mobile headers — opens the sidebar drawer. */
export function MobileMenuButton({ className }: { className?: string }) {
  return (
    <button
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-ink-900 text-white md:hidden",
        className,
      )}
      aria-label="Меню"
    >
      <Menu className="size-5" />
    </button>
  );
}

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
  businesses,
  activeId,
  email,
}: {
  conversations: Conv[];
  businesses: Biz[];
  activeId: string;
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
  const [switcher, setSwitcher] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const on = () => setOpenOn(window.location.pathname);
    window.addEventListener(OPEN_EVENT, on);
    return () => window.removeEventListener(OPEN_EVENT, on);
  }, []);

  const active = businesses.find((b) => b.id === activeId) ?? businesses[0];
  const bizName = useMemo(() => new Map(businesses.map((b) => [b.id, b.name])), [businesses]);

  // Search runs across all businesses (chat title + business name); otherwise only the active business's chats.
  const q = query.trim().toLowerCase();
  const visible = q
    ? conversations.filter(
        (c) => c.title.toLowerCase().includes(q) || (bizName.get(c.business_id ?? "") ?? "").toLowerCase().includes(q),
      )
    : conversations.filter((c) => c.business_id === activeId);

  async function newChat() {
    setCreating(true);
    const res = await fetch("/api/conversations", { method: "POST", body: JSON.stringify({ businessId: activeId }) });
    const json = await res.json();
    setCreating(false);
    if (json.conversation) {
      router.push(`/app/c/${json.conversation.id}?greet=1`);
      router.refresh();
    }
  }

  async function activate(id: string) {
    setSwitcher(false);
    if (id === activeId) return;
    const res = await fetch(`/api/businesses/${id}/activate`, { method: "POST" });
    const json = await res.json();
    router.push(json.redirect || "/app");
    router.refresh();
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
    { href: "/app/calendar", label: "Календар", icon: CalendarDays },
    { href: "/app/materials", label: "Матеріали", icon: FolderOpen },
    { href: "/app/library", label: "Медіатека", icon: Images },
    { href: "/app/analytics", label: "Аналітика", icon: BarChart3 },
    { href: "/app/business", label: "Профіль бізнесу", icon: Building2 },
  ];

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/70 md:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={cn(
          // Solid background on mobile so page content never shows through the drawer
          "fixed inset-y-0 left-0 z-50 flex w-[300px] max-w-[88vw] flex-col border-r border-white/[0.06] bg-ink-950 transition-transform duration-300 md:static md:z-auto md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-4 pb-3 pt-5">
          <Logo href="/app" />
          <button onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-lg text-white/60 hover:bg-white/5 md:hidden" aria-label="Закрити">
            <X className="size-5" />
          </button>
        </div>

        {/* Business switcher */}
        <div className="relative px-3">
          <button
            onClick={() => setSwitcher((v) => !v)}
            className="flex w-full items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-2.5 text-left transition hover:border-white/15"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-sm font-bold text-ink-950">
              {active?.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-white">{active?.name}</span>
              <span className="block truncate text-xs text-white/40">{active?.niche || "Бізнес"}</span>
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-white/40" />
          </button>
          {switcher && (
            <div className="absolute inset-x-3 top-full z-20 mt-2 rounded-2xl border border-white/10 bg-ink-900 p-1.5 shadow-2xl">
              <div className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/35">Ваші бізнеси</div>
              <div className="scrollbar-thin max-h-64 overflow-y-auto">
                {businesses.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => activate(b.id)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm text-white/80 hover:bg-white/[0.06]"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/10 text-xs font-bold text-white">
                      {b.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{b.name}</span>
                    {b.id === activeId && <Check className="size-4 text-white" />}
                  </button>
                ))}
              </div>
              <Link
                href="/app/business/new"
                onClick={() => setSwitcher(false)}
                className="mt-1 flex items-center gap-2.5 rounded-xl border-t border-white/[0.06] px-2.5 py-2.5 text-sm font-semibold text-white hover:bg-white/[0.06]"
              >
                <Plus className="size-4" /> Додати бізнес
              </Link>
            </div>
          )}
        </div>

        <div className="mt-3 space-y-2 px-3">
          <button
            onClick={newChat}
            disabled={creating}
            className="btn-light flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:opacity-60"
          >
            <Plus className="size-4" /> Новий чат
          </button>
          <label className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 text-sm focus-within:border-white/25">
            <Search className="size-4 shrink-0 text-white/35" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Пошук чатів і проєктів"
              className="min-w-0 flex-1 bg-transparent text-white placeholder:text-white/30 focus:outline-none"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Очистити">
                <X className="size-3.5 text-white/40" />
              </button>
            )}
          </label>
        </div>

        <nav className="mt-3 space-y-0.5 px-3">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                pathname.startsWith(href) && !(href === "/app/business" && pathname.startsWith("/app/business/new"))
                  ? "bg-white/[0.08] text-white"
                  : "text-white/60 hover:bg-white/[0.04] hover:text-white",
              )}
            >
              <Icon className="size-4" /> {label}
            </Link>
          ))}
        </nav>

        <div className="scrollbar-thin mt-4 flex-1 overflow-y-auto px-3 pb-4">
          {visible.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-white/35">
              {q ? "Нічого не знайдено" : "Тут з'являться чати цього бізнесу"}
            </p>
          )}
          {(q ? [["Результати пошуку", visible] as [string, Conv[]]] : groupByDate(visible)).map(([label, items]) => (
            <div key={label} className="mb-4">
              <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/30">{label}</div>
              {items.map((c) => {
                const activeChat = pathname === `/app/c/${c.id}`;
                const project = bizName.get(c.business_id ?? "") ?? "";
                return (
                  <div key={c.id} className="group relative">
                    <Link
                      href={`/app/c/${c.id}`}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2 pr-9 text-sm transition",
                        activeChat ? "bg-white/[0.08] text-white" : "text-white/60 hover:bg-white/[0.04] hover:text-white",
                      )}
                    >
                      <MessageSquare className={cn("size-3.5 shrink-0", activeChat ? "text-white" : "text-white/30")} />
                      <span className="min-w-0">
                        <span className="block truncate">{c.title}</span>
                        {q && project && <span className="block truncate text-[11px] text-white/35">{project}</span>}
                      </span>
                    </Link>
                    <button
                      onClick={() => setMenu(menu === c.id ? null : c.id)}
                      className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-white/40 opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 data-[open=true]:opacity-100 max-md:opacity-100"
                      data-open={menu === c.id}
                      aria-label="Дії"
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                    {menu === c.id && (
                      <div className="absolute right-1 top-9 z-10 w-44 rounded-xl border border-white/10 bg-ink-900 p-1 text-sm shadow-2xl">
                        <button onClick={() => rename(c)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-white/80 hover:bg-white/5">
                          <Pencil className="size-3.5" /> Перейменувати
                        </button>
                        <button onClick={() => remove(c)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-red-300 light:text-red-700 hover:bg-red-500/10">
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
          <AccountMenu email={email} />
        </div>
      </aside>
    </>
  );
}

/** Account row at the bottom of the sidebar; opens a small menu with appearance settings and sign-out. */
function AccountMenu({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const initial = (email[0] || "?").toUpperCase();
  return (
    <div className="relative">
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-full z-20 mb-2 overflow-hidden rounded-2xl border border-white/10 bg-ink-900 p-2 shadow-2xl shadow-black/40">
            <div className="px-2 pb-2 pt-1.5">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/40">
                <Palette className="size-3.5" /> Оформлення
              </div>
              <ModeSegment />
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[13px] text-white/55">Колір</span>
                <ThemeSwitcher />
              </div>
            </div>
            <div className="my-1 h-px bg-white/[0.07]" />
            <Link
              href="/privacy"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white"
            >
              <FileText className="size-4" /> Конфіденційність і умови
            </Link>
            <form action="/auth/signout" method="post">
              <button className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white">
                <LogOut className="size-4" /> Вийти
              </button>
            </form>
          </div>
        </>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-white/[0.04]"
      >
        <span className="btn-primary grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold">{initial}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-white/85">{email}</span>
          <span className="block text-xs text-white/40">Акаунт і оформлення</span>
        </span>
        <ChevronsUpDown className="size-4 shrink-0 text-white/35" />
      </button>
    </div>
  );
}
