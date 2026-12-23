"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Eye, FileText, ImagePlus, Loader2, Pencil, Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { Button, Input, Label, Textarea } from "@/components/ui/primitives";
import type { Material } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function MaterialsManager({ initial }: { initial: Material[] }) {
  const [items, setItems] = useState(initial);
  const [tab, setTab] = useState<"image" | "text">("image");
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const images = items.filter((m) => m.kind === "image");
  const texts = items.filter((m) => m.kind === "text");

  async function upload(files: FileList | File[] | null) {
    if (!files) return;
    const list = Array.from(files).slice(0, 20);
    if (!list.length) return;
    setError(null);
    setUploading(list.length);
    for (const file of list) {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/materials", { method: "POST", body: form });
      const json = await res.json().catch(() => ({}));
      if (json.material) setItems((prev) => [json.material, ...prev]);
      else setError(json.error || "Не вдалося завантажити файл");
      setUploading((n) => n - 1);
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  async function addText() {
    if (!content.trim()) return;
    setSaving(true);
    setError(null);
    const res = await fetch("/api/materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    });
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!json.material) return setError(json.error || "Не вдалося зберегти");
    setItems((prev) => [json.material, ...prev]);
    setTitle("");
    setContent("");
  }

  const [describing, setDescribing] = useState<string | null>(null);

  async function describe(m: Material) {
    setDescribing(m.id);
    setError(null);
    const res = await fetch(`/api/materials/${m.id}`, { method: "PATCH", body: JSON.stringify({ describe: true }) });
    const json = await res.json().catch(() => ({}));
    setDescribing(null);
    if (json.material) setItems((prev) => prev.map((x) => (x.id === m.id ? json.material : x)));
    else setError(json.error || "Не вдалося описати фото");
  }

  async function edit(m: Material) {
    const title = window.prompt("Назва", m.title || "");
    if (title === null) return;
    const content =
      m.kind === "image"
        ? window.prompt("Опис фото (що на ньому і для чого підходить)", m.content || "")
        : m.content;
    if (content === null) return;
    const res = await fetch(`/api/materials/${m.id}`, { method: "PATCH", body: JSON.stringify({ title, content }) });
    const json = await res.json().catch(() => ({}));
    if (json.material) setItems((prev) => prev.map((x) => (x.id === m.id ? json.material : x)));
  }

  async function remove(m: Material) {
    if (!window.confirm(`Видалити «${m.title || "матеріал"}»?`)) return;
    setItems((prev) => prev.filter((x) => x.id !== m.id));
    await fetch(`/api/materials/${m.id}`, { method: "DELETE" });
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="glass-soft flex rounded-xl p-1">
          {[
            { v: "image" as const, l: `Фото · ${images.length}` },
            { v: "text" as const, l: `Тексти · ${texts.length}` },
          ].map((t) => (
            <button
              key={t.v}
              onClick={() => setTab(t.v)}
              className={cn("rounded-lg px-4 py-1.5 text-sm font-semibold transition", tab === t.v ? "bg-white/10 text-white" : "text-white/50 hover:text-white")}
            >
              {t.l}
            </button>
          ))}
        </div>
        {items.length > 0 && (
          <Link
            href={`/app/new?deep=1&prompt=${encodeURIComponent(
              "Наповни мою сторінку Instagram з моїх матеріалів: зроби сітку з 9 постів, використовуючи мої фото, і коротко опиши кожен пост. Якщо чогось бракує — спершу уточни.",
            )}`}
            className="btn-light inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold">
            <Sparkles className="size-4" /> Наповнити сторінку з матеріалів
          </Link>
        )}
      </div>

      {error && <div className="mt-4 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200 light:text-red-700">{error}</div>}

      {tab === "image" ? (
        <div className="mt-6">
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
          <button
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              upload(e.dataTransfer.files);
            }}
            className={cn(
              "flex w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed px-6 py-10 text-center transition",
              drag ? "border-white/60 bg-white/[0.06]" : "border-white/12 hover:border-white/30 hover:bg-white/[0.03]",
            )}
          >
            <span className="grid size-12 place-items-center rounded-2xl bg-white text-ink-950">
              {uploading ? <Loader2 className="size-5 animate-spin" /> : <Upload className="size-5" />}
            </span>
            <span className="font-semibold text-white">
              {uploading ? `Завантажую й аналізую… залишилось ${uploading}` : "Перетягніть фото сюди або натисніть"}
            </span>
            <span className="text-sm text-white/45">
              Фото продуктів, команди, інтер&apos;єру, робіт — JPG, PNG, WEBP до 10 МБ. AI сам опише кожне фото.
            </span>
          </button>

          {images.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {images.map((m) => (
                <figure key={m.id} className="group overflow-hidden rounded-2xl bg-ink-900 ring-1 ring-white/10">
                  <div className="relative aspect-square overflow-hidden bg-ink-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url!} alt={m.title || ""} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />
                    <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition group-hover:opacity-100 max-md:opacity-100">
                      <button onClick={() => edit(m)} className="grid size-7 place-items-center on-media rounded-lg bg-black/60 text-white/85 hover:text-white" aria-label="Редагувати">
                        <Pencil className="size-3.5" />
                      </button>
                      <button onClick={() => remove(m)} className="grid size-7 place-items-center on-media rounded-lg bg-black/60 text-white/85 hover:text-red-300 light:hover:text-red-700" aria-label="Видалити">
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                  <figcaption className="space-y-1 p-3">
                    <div className="truncate text-sm font-semibold text-white">{m.title}</div>
                    {m.content ? (
                      <p className="line-clamp-3 text-xs leading-relaxed text-white/50" title={m.content}>
                        {m.content}
                      </p>
                    ) : (
                      <button
                        onClick={() => describe(m)}
                        disabled={describing === m.id}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 hover:text-white disabled:opacity-60"
                      >
                        {describing === m.id ? <Loader2 className="size-3.5 animate-spin" /> : <Eye className="size-3.5" />}
                        Описати за допомогою AI
                      </button>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            !uploading && (
              <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white/[0.03] p-4 text-sm text-white/50">
                <ImagePlus className="size-5 shrink-0" /> Поки немає фото. Додайте хоча б 6–9 — тоді AI зможе зібрати з них сітку профілю.
              </div>
            )
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="glass h-fit rounded-3xl p-5 md:p-6">
            <div className="mb-4 flex items-center gap-2 font-semibold text-white">
              <Plus className="size-4" /> Новий текст
            </div>
            <div className="space-y-4">
              <div>
                <Label>Назва</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Напр. Про компанію, Прайс, Кейси, Відгуки" />
              </div>
              <div>
                <Label hint="до 20 000 символів">Текст</Label>
                <Textarea
                  rows={9}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Вставте опис послуг, ціни, переваги, кейси, акції, FAQ, тексти з сайту…"
                />
              </div>
              <Button onClick={addText} loading={saving} disabled={!content.trim()} variant="light" className="w-full rounded-xl">
                Зберегти
              </Button>
            </div>
          </div>
          <div className="space-y-3">
            {texts.length === 0 && (
              <div className="flex items-center gap-3 rounded-2xl bg-white/[0.03] p-4 text-sm text-white/50">
                <FileText className="size-5 shrink-0" /> Додайте факти про бізнес — AI не вигадуватиме, а братиме їх звідси.
              </div>
            )}
            {texts.map((m) => (
              <article key={m.id} className="group rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-white">{m.title}</h3>
                  <button onClick={() => remove(m)} className="grid size-7 shrink-0 place-items-center rounded-lg text-white/40 hover:bg-white/5 hover:text-red-300 light:hover:text-red-700" aria-label="Видалити">
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <p className="mt-2 line-clamp-5 whitespace-pre-line text-sm leading-relaxed text-white/60">{m.content}</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
