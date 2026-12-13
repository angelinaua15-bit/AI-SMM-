import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline" | "soft";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading, className, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glow-blue/60",
        size === "sm" && "h-9 px-3.5 text-sm",
        size === "md" && "h-11 px-5 text-sm",
        size === "lg" && "h-13 px-7 text-[15px]",
        variant === "primary" && "btn-primary text-white",
        variant === "ghost" && "text-white/70 hover:bg-white/5 hover:text-white",
        variant === "outline" && "border border-white/12 bg-white/[0.02] text-white hover:border-white/25 hover:bg-white/[0.05]",
        variant === "soft" && "bg-white/[0.06] text-white hover:bg-white/[0.1]",
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
});

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-12 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 text-[15px] text-white placeholder:text-white/30 transition focus:border-glow-blue/60 focus:bg-white/[0.05] focus:outline-none focus:ring-4 focus:ring-glow-blue/10",
        className,
      )}
      {...props}
    />
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(
          "w-full resize-none rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[15px] leading-relaxed text-white placeholder:text-white/30 transition focus:border-glow-blue/60 focus:bg-white/[0.05] focus:outline-none focus:ring-4 focus:ring-glow-blue/10",
          className,
        )}
        {...props}
      />
    );
  },
);

export function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <span className="text-[13px] font-semibold text-white/80">{children}</span>
      {hint && <span className="text-xs text-white/35">{hint}</span>}
    </div>
  );
}

export function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition",
        active
          ? "border-glow-blue/70 bg-glow-blue/15 text-white shadow-[0_0_0_3px_rgba(61,123,255,0.12)]"
          : "border-white/10 bg-white/[0.03] text-white/65 hover:border-white/25 hover:text-white",
      )}
    >
      {children}
    </button>
  );
}

export function SocialMark({ mark, className }: { mark: string; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-ink-600 to-ink-800 text-[11px] font-bold tracking-wide text-white ring-1 ring-white/10",
        className,
      )}
    >
      {mark}
    </span>
  );
}
