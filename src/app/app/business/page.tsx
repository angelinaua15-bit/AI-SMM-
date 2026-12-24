import { BusinessForm } from "./form";
import { cookies } from "next/headers";
import { DeleteAccount } from "./delete-account";
import { InstagramCard } from "./instagram-card";
import { open } from "@/lib/secret-box";
import { MobileMenuButton } from "@/components/app/sidebar";
import { getWorkspace } from "@/lib/workspace";
import { businessToInput } from "@/lib/profile";

export const metadata = { title: "Профіль бізнесу" };

export default async function BusinessPage({ searchParams }: PageProps<"/app/business">) {
  const sp = await searchParams;
  const { supabase, businesses, active, user } = await getWorkspace();
  const { data: account } = await supabase
    .from("social_accounts")
    .select("username, name, avatar_url, external_id")
    .eq("business_id", active.id)
    .eq("provider", "instagram")
    .maybeSingle();

  // Several Instagram accounts granted: the choice list sits encrypted in a short-lived cookie.
  let choices: { username: string | null; name: string | null; avatar_url: string | null; external_id: string }[] | undefined;
  const raw = (await cookies()).get("ig_choices")?.value;
  if (sp.instagram_choose && raw) {
    try {
      const data = JSON.parse(open(raw)) as { businessId: string; accounts: { externalId: string; username: string | null; name: string | null; avatarUrl: string | null }[] };
      if (data.businessId === active.id)
        choices = data.accounts.map((a) => ({ external_id: a.externalId, username: a.username, name: a.name, avatar_url: a.avatarUrl }));
    } catch {}
  }

  return (
    <div className="scrollbar-thin flex-1 overflow-y-auto">
      <div className="mx-auto max-w-4xl px-4 py-6 md:px-8 md:py-10">
        <div className="flex items-center gap-3">
          <MobileMenuButton />
          <h1 className="text-3xl font-semibold tracking-[-0.035em] text-white md:text-4xl">{active.name}</h1>
        </div>
        <p className="mt-2 text-white/50">
          AI використовує ці дані в кожній відповіді для цього бізнесу. Оновлюйте їх, коли щось змінюється.
        </p>
        <InstagramCard
          businessId={active.id}
          account={account}
          message={typeof sp.instagram === "string" ? sp.instagram : undefined}
          ok={sp.ok === "1"}
          choices={choices}
        />
        <BusinessForm
          key={active.id}
          id={active.id}
          initial={businessToInput(active as unknown as Record<string, unknown>)}
          email={user.email || ""}
          canDelete={businesses.length > 1}
        />
        <DeleteAccount email={user.email || ""} />
      </div>
    </div>
  );
}
