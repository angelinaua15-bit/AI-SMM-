import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { getKlingTask } from "@/lib/kling";
import { uploadFromUrl } from "@/lib/storage";

export const maxDuration = 60;

/** Polled by the video card: checks the Kling task and stores the finished video. */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/video/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: gen } = await supabase
    .from("generations")
    .select("id, status, url, external_id, error, prompt")
    .eq("id", id)
    .single();
  if (!gen) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (gen.status !== "processing" || !gen.external_id) {
    return NextResponse.json({ status: gen.status, url: gen.url, error: gen.error });
  }

  try {
    const task = await getKlingTask(gen.external_id);
    if (task.status === "succeeded" && task.videoUrl) {
      // Kling URLs are hotlink-protected and expire — keep our own copy.
      const url = await uploadFromUrl(user.id, task.videoUrl, "mp4", "video/mp4");
      await supabase
        .from("generations")
        .update({ status: "succeeded", url, updated_at: new Date().toISOString() })
        .eq("id", id);
      return NextResponse.json({ status: "succeeded", url });
    }
    if (task.status === "failed") {
      const error = task.message || "Kling не зміг згенерувати відео";
      await supabase.from("generations").update({ status: "failed", error }).eq("id", id);
      return NextResponse.json({ status: "failed", error });
    }
    return NextResponse.json({ status: "processing" });
  } catch (e) {
    return NextResponse.json({ status: "processing", warning: e instanceof Error ? e.message : "" });
  }
}
