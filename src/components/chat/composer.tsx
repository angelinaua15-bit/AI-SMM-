"use client";

import { useRef, useState } from "react";
import { ArrowUp, Brain, Loader2, Paperclip, Square, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Composer({
  disabled,
  onSend,
  deep = false,
  onDeepChange,
  onStop,
}: {
  disabled: boolean;
  onSend: (text: string, images: string[]) => void;
  deep?: boolean;
  onDeepChange?: (v: boolean) => void;
  onStop?: () => void;
}) {
  const [text, setText] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function autosize() {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 220) + "px";
  }

  function send() {
    if (disabled || uploading || (!text.trim() && !images.length)) return;
    onSend(text.trim(), images);
    setText("");
    setImages([]);
    requestAnimationFrame(autosize);
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    setUploading(true);
    for (const file of Array.from(files).slice(0, 4)) {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const json = await res.json();
      if (json.url) setImages((prev) => [...prev, json.url].slice(0, 4));
      else setError(json.error || "Не вдалося завантажити файл");
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  const canSend = !disabled && !uploading && (text.trim() || images.length);

  return (
    <div className="glass ring-gradient rounded-[22px] p-2 transition focus-within:shadow-[0_0_0_4px_rgba(61,123,255,0.1)]">
      {(images.length > 0 || uploading) && (
        <div className="flex flex-wrap gap-2 px-2 pt-2">
          {images.map((url) => (
            <div key={url} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="size-16 rounded-xl object-cover ring-1 ring-white/15" />
              <button
                onClick={() => setImages((prev) => prev.filter((u) => u !== url))}
                className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ink-700 ring-1 ring-white/20"
                aria-label="Прибрати"
              >
                <X className="size-3 text-white" />
              </button>
            </div>
          ))}
          {uploading && (
            <div className="skeleton grid size-16 place-items-center rounded-xl">
              <Loader2 className="size-4 animate-spin text-white/60" />
            </div>
          )}
        </div>
      )}
      <div className="flex items-end gap-2">
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
        <button
          onClick={() => fileRef.current?.click()}
          className="grid size-10 shrink-0 place-items-center rounded-xl text-white/50 transition hover:bg-white/5 hover:text-white"
          title="Додати фото"
          aria-label="Додати фото"
        >
          <Paperclip className="size-[18px]" />
        </button>
        <textarea
          ref={ref}
          rows={1}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            autosize();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Що зробимо сьогодні?"
          className="max-h-[220px] min-h-10 flex-1 resize-none bg-transparent py-2.5 text-[15px] leading-relaxed text-white placeholder:text-white/30 focus:outline-none"
        />
        {onDeepChange && (
          <button
            onClick={() => onDeepChange(!deep)}
            className={cn(
              "flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition",
              deep ? "bg-white/15 text-white ring-1 ring-white/30" : "text-white/45 hover:bg-white/5 hover:text-white",
            )}
            title="Думати довше: глибший аналіз і якісніший результат (повільніше)"
            aria-pressed={deep}
          >
            <Brain className="size-4" />
            <span className="hidden sm:inline">Думати довше</span>
          </button>
        )}
        {disabled && onStop ? (
          <button
            onClick={onStop}
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-ink-950 transition hover:bg-white/90"
            aria-label="Зупинити"
            title="Зупинити відповідь"
          >
            <Square className="size-3.5 fill-current" />
          </button>
        ) : (
        <button
          onClick={send}
          disabled={!canSend}
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl transition",
            canSend ? "btn-light" : "bg-white/[0.06] text-white/30",
          )}
          aria-label="Надіслати"
        >
          {disabled ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-[18px]" />}
        </button>
        )}
      </div>
      {error && <div className="px-3 pb-1 pt-1 text-xs text-red-300 light:text-red-700">{error}</div>}
    </div>
  );
}
