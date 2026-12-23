"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export const THEMES = [
  { id: "mono", label: "Чорно-біла", swatch: "linear-gradient(135deg,#ffffff 50%,#0b0b0c 50%)" },
  { id: "navy", label: "Синя", swatch: "#3d6bff" },
  { id: "violet", label: "Фіолетова", swatch: "#8b5cf6" },
  { id: "emerald", label: "Смарагдова", swatch: "#10b981" },
  { id: "sunset", label: "Помаранчева", swatch: "#f97316" },
] as const;

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
const current = () => document.documentElement.dataset.theme || "mono";

export function setTheme(id: string) {
  document.documentElement.dataset.theme = id;
  try {
    localStorage.setItem("theme", id);
  } catch {}
  listeners.forEach((l) => l());
}

/** Row of colour dots; the choice is remembered in this browser. */
export function ThemeSwitcher({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, current, () => "mono");
  return (
    <div className={cn("flex items-center gap-1.5", className)} role="radiogroup" aria-label="Колір теми">
      {THEMES.map((t) => (
        <button
          key={t.id}
          role="radio"
          aria-checked={theme === t.id}
          title={t.label}
          aria-label={t.label}
          onClick={() => setTheme(t.id)}
          className={cn(
            "size-6 rounded-full ring-1 ring-white/20 transition",
            theme === t.id ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-ink-900" : "hover:scale-110",
          )}
          style={{ background: t.swatch }}
        />
      ))}
    </div>
  );
}

const currentMode = () => document.documentElement.dataset.mode || "dark";

export function setMode(mode: "dark" | "light") {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem("mode", mode);
  } catch {}
  listeners.forEach((l) => l());
}

/** Sun / moon switch between the light and dark versions of the current theme. */
export function ModeToggle({ className }: { className?: string }) {
  const mode = useSyncExternalStore(subscribe, currentMode, () => "dark");
  const light = mode === "light";
  return (
    <button
      type="button"
      onClick={() => setMode(light ? "dark" : "light")}
      aria-label={light ? "Увімкнути темну тему" : "Увімкнути світлу тему"}
      title={light ? "Темна тема" : "Світла тема"}
      className={cn(
        "relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-white/10 bg-white/[0.04] text-white/80 transition hover:bg-white/[0.08] hover:text-white",
        className,
      )}
    >
      <Sun className={cn("absolute size-[17px] transition duration-500", light ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0")} />
      <Moon className={cn("absolute size-[17px] transition duration-500", light ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100")} />
    </button>
  );
}

/** Two-option segmented control: Світла / Темна. */
export function ModeSegment({ className }: { className?: string }) {
  const mode = useSyncExternalStore(subscribe, currentMode, () => "dark");
  const opts = [
    { id: "light" as const, label: "Світла", Icon: Sun },
    { id: "dark" as const, label: "Темна", Icon: Moon },
  ];
  return (
    <div className={cn("grid grid-cols-2 gap-1 rounded-xl bg-white/[0.05] p-1", className)} role="radiogroup" aria-label="Режим теми">
      {opts.map(({ id, label, Icon }) => (
        <button
          key={id}
          role="radio"
          aria-checked={mode === id}
          onClick={() => setMode(id)}
          className={cn(
            "flex h-9 items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium transition",
            mode === id ? "bg-ink-950 text-white shadow-sm ring-1 ring-white/10" : "text-white/55 hover:text-white",
          )}
        >
          <Icon className="size-4" /> {label}
        </button>
      ))}
    </div>
  );
}
