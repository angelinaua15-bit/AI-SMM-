import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { open } from "@/lib/secret-box";
import type { IgAccount } from "@/lib/meta";
import { saveAccount } from "@/lib/instagram";

/** Saves the Instagram account the person picked when several were granted. */
export async function POST(req: NextRequest) {
  const { user } = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { externalId } = (await req.json().catch(() => ({}))) as { externalId?: string };
  const raw = req.cookies.get("ig_choices")?.value;
  if (!raw) return NextResponse.json({ error: "Час вибору минув. Підключіть Instagram ще раз." }, { status: 400 });
  let data: { businessId: string; expiresAt: string | null; accounts: IgAccount[] };
  try {
    data = JSON.parse(open(raw));
  } catch {
    return NextResponse.json({ error: "Підключіть Instagram ще раз." }, { status: 400 });
  }
  const acc = data.accounts.find((a) => a.externalId === externalId);
  if (!acc) return NextResponse.json({ error: "Акаунт не знайдено" }, { status: 400 });
  await saveAccount(user.id, data.businessId, acc, data.expiresAt);
  const res = NextResponse.json({ ok: true, username: acc.username });
  res.cookies.delete({ name: "ig_choices", path: "/" });
  return res;
}
