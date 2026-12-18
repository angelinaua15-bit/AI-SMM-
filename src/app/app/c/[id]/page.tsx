import { notFound } from "next/navigation";
import { ChatView } from "@/components/chat/chat-view";
import { getWorkspace } from "@/lib/workspace";
import type { ChatMessage } from "@/lib/utils";

export default async function ChatPage({ params, searchParams }: PageProps<"/app/c/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase, user, businesses, active } = await getWorkspace();

  const [{ data: conversation }, { data: messages }] = await Promise.all([
    supabase.from("conversations").select("id, title, business_id").eq("id", id).maybeSingle(),
    supabase
      .from("messages")
      .select("id, role, content, attachments, created_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true }),
  ]);
  if (!conversation) notFound();

  // Opening a chat of another business (e.g. from search) makes that business active
  const business = businesses.find((b) => b.id === conversation.business_id) ?? active;
  const switched = business.id !== active.id;
  if (switched) {
    await supabase.from("profiles").update({ active_business_id: business.id }).eq("id", user.id);
  }

  return (
    <ChatView
      key={id}
      conversationId={id}
      title={conversation.title}
      business={business.name}
      businessSwitched={switched}
      initialMessages={(messages ?? []) as ChatMessage[]}
      greet={sp.greet === "1" && (messages?.length ?? 0) === 0}
      autoPrompt={
        typeof sp.prompt === "string" && (messages?.length ?? 0) === 0
          ? { text: sp.prompt.slice(0, 1000), deep: sp.deep === "1" }
          : undefined
      }
    />
  );
}
