"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Loader2, Sparkles } from "lucide-react";
import type { ChatMessage } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { AttachmentView } from "@/components/chat/attachments";

export function MessageBubble({
  message,
  streaming,
  activity,
  onAction,
}: {
  message: ChatMessage;
  streaming: boolean;
  activity: string | null;
  onAction: (text: string) => void;
}) {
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
          <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-md bg-gradient-to-br from-ink-600 to-ink-700 px-4 py-3 text-[15px] leading-relaxed text-white shadow-lg shadow-black/20 ring-1 ring-white/10">
            {message.content}
          </div>
        )}
      </div>
    );
  }

  const thinking = streaming && !message.content && !message.attachments.length;

  return (
    <div className="flex animate-fade-up gap-3.5">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg btn-primary">
        <Sparkles className="size-4 text-white" />
      </span>
      <div className="min-w-0 flex-1 space-y-4">
        {thinking && !activity && (
          <div className="flex items-center gap-1.5 pt-2.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-2 animate-bounce rounded-full bg-gradient-to-br from-glow-blue to-glow-violet"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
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
            <Loader2 className="size-4 animate-spin text-glow-cyan" />
            {activity}…
          </div>
        )}
      </div>
    </div>
  );
}
