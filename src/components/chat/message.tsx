"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";
import { Check, Copy, Loader2, RotateCcw } from "lucide-react";
import { LogoMark } from "@/components/ui/logo";
import type { ChatMessage } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { AttachmentView } from "@/components/chat/attachments";

export function MessageBubble({
  message,
  streaming,
  activity,
  onAction,
  onRegenerate,
}: {
  message: ChatMessage;
  streaming: boolean;
  activity: string | null;
  onAction: (text: string) => void;
  onRegenerate?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  if (message.role === "user") {
    const images = message.attachments.filter((a) => a.kind === "image");
    return (
      <div className="flex animate-fade-up flex-col items-end gap-2">
        {images.length > 0 && (
          <div className="flex flex-wrap justify-end gap-2">
            {images.map((a, i) =>
              a.kind === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={a.url} alt="" className="size-28 rounded-2xl object-cover ring-1 ring-white/10" />
              ) : null,
            )}
          </div>
        )}
        {message.content && (
          <div className="max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-tr-lg bg-white px-4.5 py-3 text-[15px] font-medium leading-relaxed text-ink-950">
            {message.content}
          </div>
        )}
      </div>
    );
  }

  const thinking = streaming && !message.content && !message.attachments.length;

  // ChatGPT-style: the assistant's answer runs the full width, no avatar column
  return (
    <div className="animate-fade-up space-y-4">
      {thinking && !activity && (
        <div className="flex items-center gap-2.5 pt-1 text-sm text-white/50">
          <LogoMark className="size-6" animated />
          Думаю…
        </div>
      )}
      {message.content && (
        <div className={cn("prose-chat", streaming && !activity && "caret")}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
        </div>
      )}
      {message.attachments.map((a, i) => (
        <AttachmentView key={i} attachment={a} onAction={onAction} />
      ))}
      {activity && (
        <div className="glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-sm text-white/75">
          <Loader2 className="size-4 animate-spin" />
          {activity}…
        </div>
      )}
      {!streaming && message.content && (
        <div className="-ml-1.5 flex items-center gap-1 text-white/40">
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(message.content);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="grid size-8 place-items-center rounded-lg transition hover:bg-white/5 hover:text-white"
            title="Копіювати"
            aria-label="Копіювати відповідь"
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          </button>
          {onRegenerate && (
            <button
              onClick={onRegenerate}
              className="grid size-8 place-items-center rounded-lg transition hover:bg-white/5 hover:text-white"
              title="Перегенерувати"
              aria-label="Перегенерувати відповідь"
            >
              <RotateCcw className="size-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
