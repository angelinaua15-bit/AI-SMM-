"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button, Input, Label } from "@/components/ui/primitives";

const ERRORS: Record<string, string> = {
  "Invalid login credentials": "Невірний email або пароль.",
  "User already registered": "Користувач з таким email вже існує. Увійдіть.",
  "Email not confirmed": "Підтвердіть email — ми надіслали лист на вашу пошту.",
  "provider is not enabled": "Цей спосіб входу ще не увімкнено. Спробуйте email або напишіть нам.",
};

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M16.37 12.62c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.97.9-3.76 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.39 0 1.78.74 2.99.72 1.24-.02 2.02-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.39-3.69zM14.1 5.86c.63-.77 1.06-1.83.94-2.9-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.27z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function translate(msg: string) {
  if (msg.includes("URL and API key") || msg.includes("supabaseUrl") || msg.includes("Invalid URL"))
    return "Сервіс ще не налаштовано: на сервері немає ключів Supabase. Додайте їх у Vercel і зробіть Redeploy.";
  if (msg === "timeout" || msg.includes("Failed to fetch"))
    return "Сервер авторизації не відповідає. Перевірте, що проєкт Supabase активний, і спробуйте ще раз.";
  for (const [k, v] of Object.entries(ERRORS)) if (msg.includes(k)) return v;
  if (msg.toLowerCase().includes("password")) return "Пароль має містити щонайменше 8 символів.";
  return msg;
}

export function AuthForm({ mode }: { mode: "login" | "register" | "forgot" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/app";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(params.get("error"));
  const [sent, setSent] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "apple" | null>(null);

  async function oauth(provider: "google" | "apple") {
    setOauthLoading(provider);
    setError(null);
    try {
      // Ask Supabase first whether this provider is switched on, so people never land on a raw error page.
      const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      if (base && key) {
        const settings = await fetch(`${base}/auth/v1/settings`, { headers: { apikey: key } })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
        if (settings?.external && settings.external[provider] === false) {
          throw new Error("provider is not enabled");
        }
      }
      const supabase = createClient();
      const target = mode === "register" ? "/onboarding" : next;
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(target)}`,
          ...(provider === "google" ? { queryParams: { prompt: "select_account" } } : {}),
        },
      });
      if (error) throw error;
      // the browser is now leaving for the provider
    } catch (err) {
      setError(translate(err instanceof Error ? err.message : String(err)));
      setOauthLoading(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const origin = window.location.origin;
    // Never spin forever: give up after 25 s with a clear message
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), 25000),
    );
    try {
      const supabase = createClient();
      if (mode === "register") {
        if (password.length < 8) throw new Error("password");
        const { data, error } = await Promise.race([timeout, supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
            emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
          },
        })]);
        if (error) throw error;
        if (data.session) router.replace("/onboarding");
        else setSent(true);
      } else if (mode === "login") {
        const { error } = await Promise.race([timeout, supabase.auth.signInWithPassword({ email, password })]);
        if (error) throw error;
        router.replace(next);
        router.refresh();
      } else {
        const { error } = await Promise.race([
          timeout,
          supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${origin}/auth/callback?next=/reset-password`,
          }),
        ]);
        if (error) throw error;
        setSent(true);
      }
    } catch (err) {
      setError(translate(err instanceof Error ? err.message : String(err)));
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="glass rounded-3xl p-8 text-center">
        <span className="mx-auto mb-6 grid size-14 place-items-center rounded-2xl bg-white">
          <MailCheck className="size-6 text-ink-950" />
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white">Перевірте пошту</h1>
        <p className="mt-3 text-white/60">
          Ми надіслали лист на <span className="text-white">{email}</span>.{" "}
          {mode === "register" ? "Перейдіть за посиланням, щоб підтвердити акаунт." : "Перейдіть за посиланням, щоб задати новий пароль."}
        </p>
        <Link href="/login" className="mt-8 inline-block text-sm font-semibold text-glow-blue hover:underline">
          Повернутися до входу
        </Link>
      </div>
    );
  }

  const copy = {
    login: { title: "З поверненням", sub: "Увійдіть, щоб продовжити роботу з AI-менеджером.", cta: "Увійти" },
    register: { title: "Створіть акаунт", sub: "Безкоштовно. Налаштування займе 2 хвилини.", cta: "Зареєструватися" },
    forgot: { title: "Відновлення пароля", sub: "Надішлемо посилання для зміни пароля.", cta: "Надіслати посилання" },
  }[mode];

  return (
    <div className="animate-fade-up">
      <h1 className="text-4xl font-semibold tracking-[-0.035em] text-white">{copy.title}</h1>
      <p className="mt-2 text-white/55">{copy.sub}</p>

      <form onSubmit={submit} className="mt-10 space-y-5">
        {mode === "register" && (
          <div>
            <Label>Ваше ім&apos;я</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ангеліна" autoComplete="name" />
          </div>
        )}
        <div>
          <Label>Email</Label>
          <Input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            autoComplete="email"
          />
        </div>
        {mode !== "forgot" && (
          <div>
            <Label hint={mode === "login" ? undefined : "мінімум 8 символів"}>
              <span className="flex w-full items-center justify-between">Пароль</span>
            </Label>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
            {mode === "login" && (
              <Link href="/forgot-password" className="mt-2 inline-block text-[13px] text-white/45 hover:text-white">
                Забули пароль?
              </Link>
            )}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200 light:text-red-700">{error}</div>
        )}

        <Button type="submit" size="lg" variant="light" loading={loading} className="w-full rounded-2xl">
          {copy.cta}
        </Button>
      </form>

      {mode !== "forgot" && (
        <>
          <div className="my-6 flex items-center gap-4 text-[13px] text-white/40">
            <span className="h-px flex-1 bg-white/10" />
            або продовжити через
            <span className="h-px flex-1 bg-white/10" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => oauth("google")}
              disabled={!!oauthLoading}
              className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl border border-white/12 bg-white/[0.03] text-[15px] font-semibold text-white transition hover:border-white/25 hover:bg-white/[0.06] disabled:opacity-60"
            >
              {oauthLoading === "google" ? <span className="size-5 animate-spin rounded-full border-2 border-white/20 border-t-white" /> : <GoogleIcon />}
              Google
            </button>
            <button
              type="button"
              onClick={() => oauth("apple")}
              disabled={!!oauthLoading}
              className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl border border-white/12 bg-white/[0.03] text-[15px] font-semibold text-white transition hover:border-white/25 hover:bg-white/[0.06] disabled:opacity-60"
            >
              {oauthLoading === "apple" ? <span className="size-5 animate-spin rounded-full border-2 border-white/20 border-t-white" /> : <AppleIcon />}
              Apple
            </button>
          </div>
        </>
      )}

      <p className="mt-8 text-center text-sm text-white/50">
        {mode === "login" ? (
          <>
            Немає акаунта?{" "}
            <Link href="/register" className="font-semibold text-white hover:underline">
              Зареєструватися
            </Link>
          </>
        ) : (
          <>
            Вже є акаунт?{" "}
            <Link href="/login" className="font-semibold text-white hover:underline">
              Увійти
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
