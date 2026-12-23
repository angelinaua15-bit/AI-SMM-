import { NextResponse } from "next/server";
import { createServiceClient, getUser } from "@/lib/supabase/server";
import { LEGAL } from "@/lib/legal";

/** Deletes the signed-in user's account: files in storage, then the auth user (rows cascade). */
export async function DELETE() {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY && !process.env.SUPABASE_SECRET_KEY) {
    return NextResponse.json(
      { error: `Автоматичне видалення зараз недоступне. Напишіть на ${LEGAL.email} — видалимо протягом 30 днів.` },
      { status: 503 },
    );
  }

  const admin = createServiceClient();
  // Files live under <user id>/<folder>/...
  for (const folder of ["generated", "uploads", "materials", "videos"]) {
    const prefix = `${user.id}/${folder}`;
    const { data } = await admin.storage.from("media").list(prefix, { limit: 1000 });
    const paths = (data || []).map((f) => `${prefix}/${f.name}`);
    if (paths.length) await admin.storage.from("media").remove(paths);
  }
  const { data: rootFiles } = await admin.storage.from("media").list(user.id, { limit: 1000 });
  const loose = (rootFiles || []).filter((f) => f.id).map((f) => `${user.id}/${f.name}`);
  if (loose.length) await admin.storage.from("media").remove(loose);

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
