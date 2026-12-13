"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Clapperboard,
  ImageIcon,
  Lightbulb,
  PenLine,
  Search,
  Sparkles,
} from "lucide-react";
import type { Attachment, ChatMessage } from "@/lib/utils";
import { MessageBubble } from "@/components/chat/message";
import { Composer } from "@/components/chat/composer";

const QUICK = [
  { icon: CalendarDays, label: "Контент-план на тиждень", prompt: "Склади контент-план на наступний тиждень для Instagram: 5 постів, 2 Reels і Stories щодня." },
  { icon: ImageIcon, label: "Пост з фото", prompt: "Зроби готовий пост для Instagram і згенеруй до нього фото." },
  { icon: Clapperboard, label: "Відео для Reels", prompt: "Придумай ідею для Reels і згенеруй відео 9:16 на 5 секунд." },
  { icon: Lightbulb, label: "Ідеї для Stories", prompt: "Дай 7 ідей для Stories на цей тиждень з інтерактивами (опитування, тести, слайдери)." },
  { icon: Search, label: "Аналіз конкурентів", prompt: "Проаналізуй типову стратегію конкурентів у моїй ніші і скажи, чим я можу виділитися." },
  { icon: PenLine, label: "Підписи і хештеги", prompt: "Напиши 3 варіанти підпису для мого наступного посту і підбери хештеги." },
];

const TOOL_LABEL: Record<string, string> = {
  generate_image: "Генерую зображення",
  generate_video: "Запускаю відео в Kling AI",
  create_content_plan: "Складаю контент-план",
  write_post: "Пишу пост",
};

export function ChatView({
  conversationId,
  title,
  business,
  initialMessages,
  greet,
}: {
  conversationId: string;
  title: string;
  business: string;
  initialMessages: ChatMessage[];
  greet: boolean;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [streaming, setStreaming] = useState(false);
  const [activity, setActivity] = useState<string | null>(null);
  const [chatTitle, setChatTitle] = useState(title);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const greeted = useRef(false);

  const scrollDown = useCallback((smooth = true) => {
    const el = scrollRef.current;
    if (el && stickToBottom.current) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  useEffect(() => scrollDown(false), [scrollDown]);
  useEffect(() => scrollDown(), [messages, scrollDown]);

  const run = useCallback(
    async (payload: { message?: string; images?: string[]; greet?: boolean }) => {
      if (streaming) return;
      setStreaming(true);
      stickToBottom.current = true;
      const assistantId = `a-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        ...(payload.greet
          ? []
          : [
              {
                id: `u-${Date.now()}`,
                role: "user" as const,
                content: payload.message || "",
                attachments: (payload.images || []).map((url) => ({ kind: "image" as const, url, source: "upload" as const })),
              },
            ]),
        { id: assistantId, role: "assistant", content: "", attachments: [] },
      ]);

      const patch = (fn: (m: ChatMessage) => ChatMessage) =>
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? fn(m) : m)));

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conversationId, ...payload }),
        });
        if (!res.ok || !res.body) throw new Error(res.status === 401 ? "Сесія завершилась — увійдіть знову." : "Сервер недоступний");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const ev = JSON.parse(line);
            if (ev.type === "text") {
              setActivity(null);
              patch((m) => ({ ...m, content: m.content + ev.delta }));
            } else if (ev.type === "tool_start") {
              setActivity(TOOL_LABEL[ev.name] || "Працюю");
            } else if (ev.type === "attachment") {
              setActivity(null);
              patch((m) => ({ ...m, attachments: [...m.attachments, ev.attachment as Attachment] }));
            } else if (ev.type === "done") {
              if (ev.messageId) patch((m) => ({ ...m, id: ev.messageId }));
              if (ev.title) setChatTitle(ev.title);
            } else if (ev.type === "error") {
              patch((m) => ({ ...m, attachments: [...m.attachments, { kind: "error", message: ev.message }] }));
            }
          }
        }
      } catch (e) {
        patch((m) => ({
          ...m,
          attachments: [...m.attachments, { kind: "error", message: e instanceof Error ? e.message : "Помилка з'єднання" }],
        }));
      } finally {
        setStreaming(false);
        setActivity(null);
        router.refresh();
      }
    },
    [conversationId, router, streaming],
  );

  // The AI writes first
  useEffect(() => {
    if (greet && !greeted.current) {
      greeted.current = true;
      window.history.replaceState(null, "", `/app/c/${conversationId}`);
      run({ greet: true });
    }
  }, [greet, conversationId, run]);

  const empty = messages.length === 0;

  return (
    <>
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.06] px-5 pl-16 md:pl-6">
        <div className="min-w-0">
          <div className="truncate font-semibold text-white">{chatTitle}</div>
          {business && <div className="truncate text-xs text-white/40">AI SMM-менеджер · {business}</div>}
        </div>
        <div className="hidden items-center gap-2 text-xs text-white/45 lg:flex">
          <span className="glass-soft rounded-full px-3 py-1">Текст · OpenAI</span>
          <span className="glass-soft rounded-full px-3 py-1">Фото · GPT Image</span>
          <span className="glass-soft rounded-full px-3 py-1">Відео · Kling AI</span>
        </div>
      </header>

      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
        }}
        className="scrollbar-thin flex-1 overflow-y-auto"
      >
        <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6">
          {empty && !greet && (
            <div className="animate-fade-up pt-10 text-center">
              <span className="mx-auto mb-6 grid size-16 place-items-center rounded-2xl btn-primary">
                <Sparkles className="size-7 text-white" />
              </span>
              <h1 className="font-display text-3xl font-medium tracking-tight">
                <span className="text-gradient">Чим займемося сьогодні?</span>
              </h1>
              <p className="mx-auto mt-3 max-w-md text-white/50">
                Оберіть дію або напишіть своїми словами — я створю контент у стилі вашого бренду.
              </p>
              <div className="mt-10 grid gap-3 text-left sm:grid-cols-2">
                {QUICK.map(({ icon: Icon, label, prompt }) => (
                  <button
                    key={label}
                    onClick={() => run({ message: prompt })}
                    className="glass group flex items-start gap-3 rounded-2xl p-4 text-left transition hover:-translate-y-0.5 hover:border-white/20"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-glow-blue/25 to-glow-violet/20 ring-1 ring-white/10">
                      <Icon className="size-4 text-white" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-white">{label}</span>
                      <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-white/45">{prompt}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-8">
            {messages.map((m, i) => (
              <MessageBubble
                key={m.id}
                message={m}
                streaming={streaming && i === messages.length - 1 && m.role === "assistant"}
                activity={i === messages.length - 1 ? activity : null}
                onAction={(text) => run({ message: text })}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="shrink-0 px-4 pb-4 md:px-6 md:pb-6">
        <div className="mx-auto w-full max-w-3xl">
          {!empty && (
            <div className="scrollbar-thin mb-3 flex gap-2 overflow-x-auto pb-1">
              {QUICK.map(({ icon: Icon, label, prompt }) => (
                <button
                  key={label}
                  disabled={streaming}
                  onClick={() => run({ message: prompt })}
                  className="glass-soft flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-white/65 transition hover:border-white/20 hover:text-white disabled:opacity-40"
                >
                  <Icon className="size-3.5" /> {label}
                </button>
              ))}
            </div>
          )}
          <Composer disabled={streaming} onSend={(message, images) => run({ message, images })} />
          <p className="mt-2.5 text-center text-[11px] text-white/30">
            AI може помилятися. Перевіряйте важливі факти перед публікацією.
          </p>
        </div>
      </div>
    </>
  );
}
