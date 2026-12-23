"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button, Input, Label } from "@/components/ui/primitives";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError("Пароль має містити щонайменше 8 символів.");
    setLoading(true);
    try {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) return setError(error.message);
      router.replace("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка з'єднання");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-up">
      <h1 className="text-4xl font-semibold tracking-[-0.035em] text-white">Новий пароль</h1>
      <p className="mt-2 text-white/55">Придумайте надійний пароль для акаунта.</p>
      <form onSubmit={submit} className="mt-10 space-y-5">
        <div>
          <Label hint="мінімум 8 символів">Пароль</Label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </div>
        {error && <div className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200 light:text-red-700">{error}</div>}
        <Button type="submit" size="lg" variant="light" loading={loading} className="w-full rounded-2xl">
          Зберегти пароль
        </Button>
      </form>
    </div>
  );
}
