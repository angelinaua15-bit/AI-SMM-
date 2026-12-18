# AI SMM Studio

An AI SMM manager in a chat. The client signs up with email, tells the platform about their business and social accounts, and lands in a ChatGPT-style chat where the **AI writes first**: it greets them, shows it understands the business and suggests ideas. From there the client simply writes what they need and the AI does it.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (Auth, Postgres, Storage, RLS) · OpenAI (text + GPT Image) · Kling AI (video).

## Features

- **Email sign-up and login**, email confirmation, password reset.
- **4-step onboarding:** business and niche, audience and goals, social accounts (Instagram, Facebook, TikTok, Telegram, YouTube, LinkedIn, website), brand style.
- **AI chat** with streamed replies, history and conversation list. The AI writes the first message.
- **AI tools inside the chat:**
  - `generate_image`: photos and graphics via OpenAI GPT Image (1:1, 4:5, 9:16, 16:9, up to 4 variants).
  - `generate_video`: Reels/TikTok videos via Kling AI, from text or by animating a photo. Generation runs in the background with a progress card, and the finished MP4 is saved to Supabase Storage.
  - `create_content_plan`: a content-plan table with a «Створити» (Create) button on every item.
  - `write_post`: a ready-to-publish post with caption, hashtags, visual idea and best time to publish.
- **Photo uploads into the chat:** the AI analyzes them and can animate them into a video.
- **Quick actions:** content plan, post with photo, Reels video, Stories ideas, competitor analysis, captions.
- **Unlimited businesses per account:** each has its own profile, chats, materials, media and analytics; switch from the sidebar.
- **Materials:** upload the business's real photos and texts (about, prices, cases). The AI uses them first when it writes posts or fills the Instagram grid, and generates new images only when nothing fits.
- **Clarifying questions:** before big tasks the AI asks 1–3 questions with tappable answers.
- **Page analysis and grid:** the AI reads the website or a public page (`fetch_page`), analyses uploaded screenshots, and draws an Instagram profile mockup (`create_feed_grid`), optionally generating visuals for every tile.
- **«Думати довше»:** a deep mode with higher reasoning effort for analysis and strategy.
- **AI vision for materials:** every uploaded photo is described by the AI (what it shows, mood, best use), so the AI picks the right photo for each post or grid tile.
- **Brand visuals from real photos:** `generate_image` can take the business's own photos as references (`reference_image_urls`) and keep the real product in a new scene.
- **Content calendar:** add a content plan or a post to the calendar in one click; month grid on desktop, agenda on phone, statuses «Заплановано / Готово / Опубліковано», move dates, create the post from any item.
- **Chat controls:** stop a reply, copy an answer, regenerate the last answer.
- **Analytics** per business: requests, photos, videos, materials, 30-day activity, what the AI produced, and a comparison table.
- **Chat search** across all chats by chat title and business name.
- **Themes:** black & white by default, plus navy, violet, emerald and orange; chosen in the sidebar and remembered in the browser.
- **Media library** with every photo and video of the active business, filters and download.
- **«Мій бізнес» (My business) page:** edit the profile and social links; shows usage stats.
- **Cost protection:** daily image and video limits per user.
- **Security:** Row Level Security, so each user sees only their own data; API keys live only on the server.
- Cinematic dark design: living photo walls, marquees, carousels, scroll animations; responsive on desktop and phone. Stock photos from Unsplash (Unsplash License).

## Running it

### 1. Supabase
1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor →** run the files in `supabase/migrations/` in order (`0001`, `0002`, `0003`). This creates the tables, RLS and the `media` bucket.
3. **Authentication → URL Configuration:** set the Site URL (for example `https://your-domain.com`) and add `https://your-domain.com/auth/callback` to Redirect URLs (plus `http://localhost:3000/auth/callback` for local development).
4. **Project Settings → API:** copy the URL, the `anon` key and the `service_role` key.

### 2. Keys
```bash
cp .env.example .env.local
```
Fill in `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY` from [platform.openai.com](https://platform.openai.com/api-keys)
- `KLING_API_KEY` from [Kling AI Developer](https://app.klingai.com/global/dev); the legacy pair `KLING_ACCESS_KEY` + `KLING_SECRET_KEY` also works

### 3. Start
```bash
npm install
npm run dev
```
Open http://localhost:3000

### Deploying to Vercel
Import the repository into Vercel, add the variables from `.env.example` under Settings → Environment Variables, and deploy. Then add the production domain to Supabase (step 1.3).

## Models and settings

Everything is configured through environment variables, so models can be swapped without code changes:

| Variable | Default | Controls |
| --- | --- | --- |
| `OPENAI_TEXT_MODEL` | `gpt-6.1-sol` | chat, strategy, posts |
| `OPENAI_IMAGE_MODEL` | `gpt-image-2` | images |
| `OPENAI_IMAGE_QUALITY` | `medium` | image quality and price |
| `OPENAI_REASONING_EFFORT` | `low` | everyday reasoning (`low`, `medium`, `high`, `off`) |
| `OPENAI_DEEP_REASONING_EFFORT` | `high` | reasoning in «Думати довше» mode |
| `KLING_MODEL` | `kling-4.0` | video (`kling-4.0-flash` is cheaper and faster) |
| `KLING_RESOLUTION` | `1080p` | video resolution |
| `DAILY_IMAGE_LIMIT` / `DAILY_VIDEO_LIMIT` | `40` / `5` | daily limits per user |

## Project structure

```
src/
  app/
    page.tsx                landing page
    (auth)/                 login, register, password reset
    onboarding/             4-step wizard
    app/                    workspace: chat, media library, my business
    api/chat                AI chat streaming + tools
    api/video/[id]          Kling status check and saving the video
    api/upload              photo uploads
  components/               UI, chat, sidebar
  lib/ai/                   prompts, tools, OpenAI client
  lib/kling.ts              Kling AI client
  proxy.ts                  session refresh and route protection
supabase/migrations/        database schema
```

## Next steps (roadmap)

- Auto-posting to Instagram and Facebook through the Meta Graph API (needs App Review).
- Content calendar with drag-and-drop.
- Paid plans and credits (Stripe / WayForPay).
- Analytics from Instagram Insights.
