import { BusinessForm } from "./form";
import { DeleteAccount } from "./delete-account";
import { MobileMenuButton } from "@/components/app/sidebar";
import { getWorkspace } from "@/lib/workspace";
import { businessToInput } from "@/lib/profile";

export const metadata = { title: "Профіль бізнесу" };

export default async function BusinessPage() {
  const { businesses, active, user } = await getWorkspace();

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
