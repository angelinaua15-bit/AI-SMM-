import type { Metadata, Viewport } from "next";
import "./globals.css";
import { APP_NAME } from "@/lib/utils";

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} — ваш AI SMM-менеджер`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "AI SMM-менеджер для Instagram, Facebook і TikTok: стратегія, контент-план, пости, фото та відео для Reels — в одному чаті.",
};

export const viewport: Viewport = {
  themeColor: "#060e26",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uk" className="h-full">
      <body className="min-h-full bg-ink-950 antialiased">{children}</body>
    </html>
  );
}
