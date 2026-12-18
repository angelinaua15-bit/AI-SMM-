import { OnboardingWizard } from "@/app/onboarding/wizard";

export const metadata = { title: "Новий бізнес" };

/** «Додати бізнес»: the same 4-step setup, shown over the app. */
export default function NewBusinessPage() {
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-ink-950">
      <OnboardingWizard name="" mode="add" />
    </div>
  );
}
