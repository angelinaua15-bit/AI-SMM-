import type OpenAI from "openai";
import { getUser } from "@/lib/supabase/server";
import { openai, TEXT_MODEL } from "@/lib/ai/openai";
import { TOOLS, runTool } from "@/lib/ai/tools";
import { systemPrompt, greetingInstruction } from "@/lib/ai/prompts";
import type { Attachment, Profile } from "@/lib/utils";

export const maxDuration = 300;

type Msg = OpenAI.Chat.Completions.ChatCompletionMessageParam;
type Body = {
  conversationId: string;
  message?: string;
  images?: string[];
  greet?: boolean;
};

function summarize(att: Attachment[]): string {
  return att
    .map((a) => {
      switch (a.kind) {
        case "image":
          return `[${a.source === "upload" ? "Клієнт завантажив фото" : "Згенеровано фото"}: ${a.url}${a.prompt ? ` — ${a.prompt}` : ""}]`;
        case "video":
          return `[Відео в Kling: ${a.prompt}]`;
        case "content_plan":
          return `[Контент-план «${a.title}»: ${a.items.map((i) => `${i.day} ${i.format} — ${i.topic}`).join("; ")}]`;
        case "post":
          return `[Пост ${a.platform}/${a.format}: ${a.caption.slice(0, 400)}]`;
        default:
          return "";
      }
    })
    .filter(Boolean)
    .join("\n");
}

export async function POST(req: Request) {
  const { supabase, user } = await getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const body = (await req.json()) as Body;
  const { conversationId } = body;

  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, title")
    .eq("id", conversationId)
    .single();
  if (!conversation) return new Response("Not found", { status: 404 });

  const [{ data: profile }, { data: history }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single<Profile>(),
    supabase
      .from("messages")
      .select("role, content, attachments")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(40),
  ]);

  // Save the user's message first
  const userImages: Attachment[] = (body.images || []).map((url) => ({ kind: "image", url, source: "upload" }));
  if (!body.greet) {
    if (!body.message?.trim() && !userImages.length) return new Response("Empty", { status: 400 });
    await supabase.from("messages").insert({
      conversation_id: conversationId,
      user_id: user.id,
      role: "user",
      content: body.message?.trim() || "",
      attachments: userImages,
    });
  }

  const messages: Msg[] = [{ role: "system", content: systemPrompt(profile ?? null) }];
  for (const m of history ?? []) {
    const extra = summarize((m.attachments as Attachment[]) || []);
    const text = [m.content, extra].filter(Boolean).join("\n");
    if (text) messages.push({ role: m.role as "user" | "assistant", content: text });
  }
  if (body.greet) {
    const { count } = await supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id);
    messages.push({ role: "system", content: greetingInstruction((count ?? 0) === 0) });
  } else {
    const parts: OpenAI.Chat.Completions.ChatCompletionContentPart[] = [
      { type: "text", text: body.message?.trim() || "Подивись на це фото." },
      ...userImages.map((a) => ({
        type: "image_url" as const,
        image_url: { url: (a as { url: string }).url },
      })),
      ...(userImages.length
        ? [{ type: "text" as const, text: `URL завантажених фото: ${userImages.map((a) => (a as { url: string }).url).join(", ")}` }]
        : []),
    ];
    messages.push({ role: "user", content: parts });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: unknown) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      let fullText = "";
      const allAttachments: Attachment[] = [];

      try {
        for (let step = 0; step < 4; step++) {
          const completion = await openai().chat.completions.create({
            model: TEXT_MODEL,
            messages,
            tools: body.greet ? undefined : TOOLS,
            stream: true,
            max_completion_tokens: 4000,
            // Chat Completions accepts function tools only with reasoning turned off
            reasoning_effort: "none",
          });

          let stepText = "";
          const calls: Record<number, { id: string; name: string; args: string }> = {};
          for await (const chunk of completion) {
            const delta = chunk.choices[0]?.delta;
            if (!delta) continue;
            if (delta.content) {
              stepText += delta.content;
              send({ type: "text", delta: delta.content });
            }
            for (const tc of delta.tool_calls ?? []) {
              const c = (calls[tc.index] ??= { id: "", name: "", args: "" });
              if (tc.id) c.id = tc.id;
              if (tc.function?.name) {
                c.name = tc.function.name;
                send({ type: "tool_start", name: c.name });
              }
              if (tc.function?.arguments) c.args += tc.function.arguments;
            }
          }
          fullText += stepText;

          const callList = Object.values(calls).filter((c) => c.name);
          if (!callList.length) break;

          messages.push({
            role: "assistant",
            content: stepText || null,
            tool_calls: callList.map((c) => ({
              id: c.id,
              type: "function" as const,
              function: { name: c.name, arguments: c.args },
            })),
          });

          const results = await Promise.all(
            callList.map((c) => runTool(c.name, c.args, { supabase, userId: user.id, conversationId })),
          );
          results.forEach((r, i) => {
            allAttachments.push(...r.attachments);
            for (const a of r.attachments) send({ type: "attachment", attachment: a });
            messages.push({ role: "tool", tool_call_id: callList[i].id, content: r.result });
          });
          if (stepText) {
            fullText += "\n\n";
            send({ type: "text", delta: "\n\n" });
          }
        }

        const { data: saved } = await supabase
          .from("messages")
          .insert({
            conversation_id: conversationId,
            user_id: user.id,
            role: "assistant",
            content: fullText.trim(),
            attachments: allAttachments,
          })
          .select("id")
          .single();

        // Title the conversation from the first user message
        let title: string | undefined;
        if (!body.greet && conversation.title === "Новий чат" && body.message) {
          title = body.message.trim().replace(/\s+/g, " ").slice(0, 48);
        }
        await supabase
          .from("conversations")
          .update({ updated_at: new Date().toISOString(), ...(title ? { title } : {}) })
          .eq("id", conversationId);

        send({ type: "done", messageId: saved?.id, title });
      } catch (e) {
        const message = e instanceof Error ? e.message : "Сталася помилка";
        send({ type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
