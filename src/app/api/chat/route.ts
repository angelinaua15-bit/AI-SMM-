import type OpenAI from "openai";
import { getUser } from "@/lib/supabase/server";
import { openai, reasoning, TEXT_MODEL } from "@/lib/ai/openai";
import { RESPONSE_TOOLS, runTool } from "@/lib/ai/tools";
import { systemPrompt, greetingInstruction } from "@/lib/ai/prompts";
import type { Attachment, Business, Material } from "@/lib/utils";

export const maxDuration = 300;

type InputItem = OpenAI.Responses.ResponseInputItem;
type Body = {
  conversationId: string;
  message?: string;
  images?: string[];
  greet?: boolean;
  deep?: boolean;
  regenerate?: boolean;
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
          return `[Пост ${a.platform}/${a.format}: ${a.caption.slice(0, 400)}${a.image_url ? ` · фото ${a.image_url}` : ""}]`;
        case "questions":
          return `[Задано уточнюючі питання: ${a.questions.map((q) => q.question).join(" / ")}]`;
        case "feed_grid":
          return `[Сітка «${a.title}»: ${a.tiles.map((t, i) => `${i + 1}. ${t.format} — ${t.title}${t.image_url ? ` (${t.image_url})` : ""}`).join("; ")}]`;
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
    .select("id, title, business_id")
    .eq("id", conversationId)
    .single();
  if (!conversation) return new Response("Not found", { status: 404 });
  const businessId: string | null = conversation.business_id;

  // «Перегенерувати»: drop the last answer, then answer the same request again
  if (body.regenerate) {
    const { data: last } = await supabase
      .from("messages")
      .select("id, role")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (last?.role === "assistant") await supabase.from("messages").delete().eq("id", last.id);
  }

  const [{ data: business }, { data: materials }, { data: history }] = await Promise.all([
    businessId
      ? supabase.from("businesses").select("*").eq("id", businessId).maybeSingle<Business>()
      : Promise.resolve({ data: null }),
    businessId
      ? supabase.from("materials").select("*").eq("business_id", businessId).order("created_at", { ascending: false }).limit(80)
      : Promise.resolve({ data: [] }),
    supabase
      .from("messages")
      .select("role, content, attachments")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(40),
  ]);

  const userImages: Attachment[] = (body.images || []).map((url) => ({ kind: "image", url, source: "upload" }));
  if (!body.greet && !body.regenerate) {
    if (!body.message?.trim() && !userImages.length) return new Response("Empty", { status: 400 });
    await supabase.from("messages").insert({
      conversation_id: conversationId,
      user_id: user.id,
      role: "user",
      content: body.message?.trim() || "",
      attachments: userImages,
    });
  }

  // Conversation history as Responses API input
  const input: InputItem[] = [];
  for (const m of history ?? []) {
    const extra = summarize((m.attachments as Attachment[]) || []);
    const text = [m.content, extra].filter(Boolean).join("\n");
    if (text) input.push({ role: m.role as "user" | "assistant", content: text });
  }
  let instructions = systemPrompt(business ?? null, (materials ?? []) as Material[]);
  if (body.deep) {
    instructions += "\n\nРЕЖИМ «ДУМАТИ ДОВШЕ»: клієнт просить максимально глибоку і якісну роботу. Продумай задачу ретельно, перевір логіку, дай розгорнутий, конкретний результат.";
  }
  if (body.greet) {
    const { data: bizChats } = businessId
      ? await supabase.from("conversations").select("id").eq("business_id", businessId)
      : { data: [] as { id: string }[] };
    const ids = (bizChats ?? []).map((c) => c.id);
    const { count } = ids.length
      ? await supabase.from("messages").select("id", { count: "exact", head: true }).in("conversation_id", ids)
      : { count: 0 };
    instructions += "\n\n" + greetingInstruction((count ?? 0) === 0);
    input.push({ role: "user", content: "(Клієнт щойно відкрив чат. Напиши перше повідомлення.)" });
  } else if (!body.regenerate) {
    const urls = userImages.map((a) => (a as { url: string }).url);
    input.push({
      role: "user",
      content: [
        { type: "input_text", text: body.message?.trim() || "Подивись на це фото." },
        ...urls.map((url) => ({ type: "input_image" as const, image_url: url, detail: "auto" as const })),
        ...(urls.length ? [{ type: "input_text" as const, text: `URL завантажених фото: ${urls.join(", ")}` }] : []),
      ],
    });
  }

  const encoder = new TextEncoder();
  let aborted = false;
  req.signal.addEventListener("abort", () => {
    aborted = true;
  });

  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: unknown) => {
        if (aborted) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
        } catch {
          aborted = true; // the client went away («Стоп» or closed tab)
        }
      };
      let fullText = "";
      const allAttachments: Attachment[] = [];
      let failure: string | null = null;

      try {
        let nextInput: InputItem[] = input;
        let previousResponseId: string | undefined;

        for (let step = 0; step < 6 && !aborted; step++) {
          const events = await openai().responses.create(
            {
              model: TEXT_MODEL,
              instructions,
              input: nextInput,
              previous_response_id: previousResponseId,
              tools: body.greet ? undefined : RESPONSE_TOOLS,
              reasoning: reasoning(body.deep),
              max_output_tokens: body.deep ? 16000 : 8000,
              stream: true,
            },
            { signal: req.signal },
          );

          let stepText = "";
          const calls: OpenAI.Responses.ResponseFunctionToolCall[] = [];
          for await (const ev of events) {
            if (ev.type === "response.output_text.delta") {
              stepText += ev.delta;
              send({ type: "text", delta: ev.delta });
            } else if (ev.type === "response.output_item.added" && ev.item.type === "function_call") {
              send({ type: "tool_start", name: ev.item.name });
            } else if (ev.type === "response.output_item.done" && ev.item.type === "function_call") {
              calls.push(ev.item);
            } else if (ev.type === "response.completed") {
              previousResponseId = ev.response.id;
            } else if (ev.type === "response.failed") {
              throw new Error(ev.response.error?.message || "Модель не змогла відповісти");
            } else if (ev.type === "error") {
              throw new Error(ev.message || "Помилка OpenAI");
            }
          }
          fullText += stepText;
          if (aborted || !calls.length || !previousResponseId) break;

          const results = await Promise.all(
            calls.map((c) => runTool(c.name, c.arguments, { supabase, userId: user.id, conversationId, businessId })),
          );
          nextInput = results.map((r, i) => {
            allAttachments.push(...r.attachments);
            for (const a of r.attachments) send({ type: "attachment", attachment: a });
            return { type: "function_call_output" as const, call_id: calls[i].call_id, output: r.result };
          });
          if (results.some((r) => r.stop)) break; // clarifying questions: wait for the client's answer
          if (stepText) {
            fullText += "\n\n";
            send({ type: "text", delta: "\n\n" });
          }
        }
      } catch (e) {
        if (!aborted) failure = e instanceof Error ? e.message : "Сталася помилка";
      }

      // Keep whatever was produced — also after «Стоп»
      let savedId: string | undefined;
      let title: string | undefined;
      try {
        if (fullText.trim() || allAttachments.length) {
          const { data: saved } = await supabase
            .from("messages")
            .insert({
              conversation_id: conversationId,
              user_id: user.id,
              role: "assistant",
              content: fullText.trim() + (aborted ? "\n\n_(зупинено)_" : ""),
              attachments: allAttachments,
            })
            .select("id")
            .single();
          savedId = saved?.id;
        }
        if (!body.greet && !body.regenerate && conversation.title === "Новий чат" && body.message) {
          title = body.message.trim().replace(/\s+/g, " ").slice(0, 48);
        }
        await supabase
          .from("conversations")
          .update({ updated_at: new Date().toISOString(), ...(title ? { title } : {}) })
          .eq("id", conversationId);
      } catch {
        // saving is best-effort; the answer was already streamed
      }

      if (failure) send({ type: "error", message: failure });
      send({ type: "done", messageId: savedId, title });
      try {
        controller.close();
      } catch {}
    },
    cancel() {
      aborted = true;
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
