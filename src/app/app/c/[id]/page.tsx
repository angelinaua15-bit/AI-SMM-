import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { ChatView } from "@/components/chat/chat-view";
import type { ChatMessage } from "@/lib/utils";

export default async function ChatPage({ params, searchParams }: PageProps<"/app/c/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");

  const [{ data: conversation }, { data: messages }, { data: profile }] = await Promise.all([
    supabase.from("conversations").select("id, title").eq("id", id).maybeSingle(),
    supabase
      .from("messages")
      .select("id, role, content, attachments, created_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true }),
    supabase.from("profiles").select("business_name, onboarded").eq("id", user.id).single(),
  ]);
  if (!profile?.onboarded) redirect("/onboarding");
  if (!conversation) notFound();

  return (
    <ChatView
      key={id}
      conversationId={id}
      title={conversation.title}
      business={profile?.business_name || ""}
      initialMessages={(messages ?? []) as ChatMessage[]}
      greet={sp.greet === "1" && (messages?.length ?? 0) === 0}
    />
  );
}
