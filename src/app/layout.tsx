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
  themeColor: "#050505",
};

// Applies the saved colour theme before the first paint, so there is no flash.
const THEME_SCRIPT = `try{var d=document.documentElement,t=localStorage.getItem("theme"),m=localStorage.getItem("mode");if(t)d.dataset.theme=t;if(m)d.dataset.mode=m}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uk" className="h-full" data-theme="mono" data-mode="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full bg-ink-950 antialiased">{children}</body>
    </html>
  );
}
