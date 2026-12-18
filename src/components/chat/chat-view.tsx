"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarDays, Clapperboard, Globe, ImageIcon, LayoutGrid, Lightbulb, PenLine } from "lucide-react";
import type { Attachment, ChatMessage } from "@/lib/utils";
import { MessageBubble } from "@/components/chat/message";
import { LogoMark } from "@/components/ui/logo";
import { Composer } from "@/components/chat/composer";
import { MobileMenuButton } from "@/components/app/sidebar";

const QUICK = [
  { icon: Globe, label: "Аналіз сторінки", prompt: "Проаналізуй мою сторінку в Instagram і сайт: що працює, що ні і що покращити.", deep: true },
  { icon: LayoutGrid, label: "Сітка профілю", prompt: "Зроби візуалізацію сітки мого Instagram на 9 постів з моїх матеріалів.", deep: true },
  { icon: CalendarDays, label: "Контент-план на тиждень", prompt: "Склади контент-план на наступний тиждень для Instagram: 5 постів, 2 Reels і Stories щодня." },
  { icon: ImageIcon, label: "Пост з фото", prompt: "Зроби готовий пост для Instagram з фото." },
  { icon: Clapperboard, label: "Відео для Reels", prompt: "Придумай ідею для Reels і згенеруй відео 9:16 на 5 секунд." },
  { icon: Lightbulb, label: "Ідеї для Stories", prompt: "Дай 7 ідей для Stories на цей тиждень з інтерактивами (опитування, тести, слайдери)." },
  { icon: PenLine, label: "Підписи і хештеги", prompt: "Напиши 3 варіанти підпису для мого наступного посту і підбери хештеги." },
];

const TOOL_LABEL: Record<string, string> = {
  ask_questions: "Формулюю питання",
  fetch_page: "Відкриваю і читаю сторінку",
  create_feed_grid: "Будую сітку профілю",
  generate_image: "Генерую зображення",
  generate_video: "Запускаю відео в Kling AI",
  create_content_plan: "Складаю контент-план",
  write_post: "Пишу пост",
};

export function ChatView({
  conversationId,
  title,
  business,
  businessSwitched = false,
  initialMessages,
  greet,
  autoPrompt,
}: {
  conversationId: string;
  title: string;
  business: string;
  businessSwitched?: boolean;
  initialMessages: ChatMessage[];
  greet: boolean;
  autoPrompt?: { text: string; deep: boolean };
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [streaming, setStreaming] = useState(false);
  const [activity, setActivity] = useState<string | null>(null);
  const [chatTitle, setChatTitle] = useState(title);
  const [deep, setDeep] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const greeted = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const scrollDown = useCallback((smooth = true) => {
    const el = scrollRef.current;
    if (el && stickToBottom.current) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  useEffect(() => scrollDown(false), [scrollDown]);
  // The server made this chat's business active — refresh the sidebar to match
  useEffect(() => {
    if (businessSwitched) router.refresh();
  }, [businessSwitched, router]);
  useEffect(() => scrollDown(), [messages, scrollDown]);

  const run = useCallback(
    async (payload: { message?: string; images?: string[]; greet?: boolean; deep?: boolean; regenerate?: boolean }) => {
      if (streaming) return;
      setStreaming(true);
      stickToBottom.current = true;
      const assistantId = `a-${Date.now()}`;
      const ac = new AbortController();
      abortRef.current = ac;
      setMessages((prev) => [
        ...(payload.regenerate && prev.at(-1)?.role === "assistant" ? prev.slice(0, -1) : prev),
        ...(payload.greet || payload.regenerate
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
          body: JSON.stringify({ conversationId, ...payload, deep: payload.deep ?? deep }),
          signal: ac.signal,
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
        if (ac.signal.aborted) {
          patch((m) => ({ ...m, content: m.content ? `${m.content}\n\n_(зупинено)_` : "_(зупинено)_" }));
        } else {
          patch((m) => ({
            ...m,
            attachments: [...m.attachments, { kind: "error", message: e instanceof Error ? e.message : "Помилка з'єднання" }],
          }));
        }
      } finally {
        abortRef.current = null;
        setStreaming(false);
        setActivity(null);
        router.refresh();
      }
    },
    [conversationId, router, streaming, deep],
  );

  // The AI writes first — or starts straight away on a prompt passed in the link
  useEffect(() => {
    if (greeted.current) return;
    if (autoPrompt) {
      greeted.current = true;
      window.history.replaceState(null, "", `/app/c/${conversationId}`);
      run({ message: autoPrompt.text, deep: autoPrompt.deep });
    } else if (greet) {
      greeted.current = true;
      window.history.replaceState(null, "", `/app/c/${conversationId}`);
      run({ greet: true });
    }
  }, [greet, autoPrompt, conversationId, run]);

  const empty = messages.length === 0 && !autoPrompt;

  return (
    <>
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] px-3 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <MobileMenuButton />
          <div className="min-w-0">
            <div className="truncate font-semibold text-white">{business}</div>
            <div className="truncate text-xs text-white/40">{chatTitle}</div>
          </div>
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
        <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-6 md:py-8">
          {empty && !greet && (
            <div className="animate-fade-up pt-10 text-center">
              <LogoMark animated className="mx-auto mb-7 size-16" />
              <h1 className="text-4xl font-semibold tracking-[-0.035em] md:text-5xl">
                Чим займемося <span className="font-serif-italic font-normal text-accent">сьогодні?</span>
              </h1>
              <p className="mx-auto mt-3 max-w-md text-white/50">
                Оберіть дію або напишіть своїми словами — я створю контент у стилі вашого бренду.
              </p>
              <div className="mt-10 grid gap-3 text-left sm:grid-cols-2">
                {QUICK.map(({ icon: Icon, label, prompt, deep: d }) => (
                  <button
                    key={label}
                    onClick={() => run({ message: prompt, deep: d })}
                    className="glass group flex items-start gap-3 rounded-2xl p-4 text-left transition hover:-translate-y-0.5 hover:border-white/20"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/[0.07] ring-1 ring-white/10 transition group-hover:bg-white group-hover:text-ink-950">
                      <Icon className="size-4" />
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
                onRegenerate={
                  !streaming && i === messages.length - 1 && m.role === "assistant" && i > 0
                    ? () => run({ regenerate: true })
                    : undefined
                }
              />
            ))}
          </div>
        </div>
      </div>

      <div className="shrink-0 px-3 pb-3 md:px-6 md:pb-6">
        <div className="mx-auto w-full max-w-3xl">
          {!empty && (
            <div className="scrollbar-thin mb-3 flex gap-2 overflow-x-auto pb-1">
              {QUICK.map(({ icon: Icon, label, prompt, deep: d }) => (
                <button
                  key={label}
                  disabled={streaming}
                  onClick={() => run({ message: prompt, deep: d })}
                  className="glass-soft flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-white/65 transition hover:border-white/20 hover:text-white disabled:opacity-40"
                >
                  <Icon className="size-3.5" /> {label}
                </button>
              ))}
            </div>
          )}
          <Composer
            disabled={streaming}
            onStop={() => abortRef.current?.abort()}
            deep={deep}
            onDeepChange={setDeep}
            onSend={(message, images) => run({ message, images })}
          />
          <p className="mt-2.5 text-center text-[11px] text-white/30">
            AI може помилятися. Перевіряйте важливі факти перед публікацією.
          </p>
        </div>
      </div>
    </>
  );
}
