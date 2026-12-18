import type OpenAI from "openai";
import { getUser } from "@/lib/supabase/server";
import { openai, TEXT_MODEL } from "@/lib/ai/openai";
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
};

/**
 * Reasoning effort for the text model; "off" sends no reasoning setting at all.
 * «Думати довше» in the composer raises it for deep analysis.
 */
function reasoning(deep?: boolean): OpenAI.Responses.ResponseCreateParams["reasoning"] {
  const effort = (process.env.OPENAI_REASONING_EFFORT || "low").toLowerCase();
  if (effort === "off") return undefined;
  if (deep) return { effort: (process.env.OPENAI_DEEP_REASONING_EFFORT || "high") as OpenAI.ReasoningEffort };
  return { effort: effort as OpenAI.ReasoningEffort };
}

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
  } else {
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
  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: unknown) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      let fullText = "";
      const allAttachments: Attachment[] = [];

      try {
        let nextInput: InputItem[] = input;
        let previousResponseId: string | undefined;

        for (let step = 0; step < 6; step++) {
          const events = await openai().responses.create({
            model: TEXT_MODEL,
            instructions,
            input: nextInput,
            previous_response_id: previousResponseId,
            tools: body.greet ? undefined : RESPONSE_TOOLS,
            reasoning: reasoning(body.deep),
            max_output_tokens: body.deep ? 16000 : 8000,
            stream: true,
          });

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
          if (!calls.length || !previousResponseId) break;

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
