-- Instagram publishing: connected accounts and publish results on calendar items.

create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  provider text not null default 'instagram' check (provider in ('instagram')),
  external_id text not null,          -- Instagram professional account id
  username text,
  name text,
  avatar_url text,
  page_id text,
  access_token text not null,         -- encrypted on the server, never sent to the browser
  token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, provider)
);

alter table public.social_accounts enable row level security;

drop policy if exists "own social accounts" on public.social_accounts;
create policy "own social accounts" on public.social_accounts
  for select using (auth.uid() = user_id);
drop policy if exists "own social accounts delete" on public.social_accounts;
create policy "own social accounts delete" on public.social_accounts
  for delete using (auth.uid() = user_id);

-- The browser may read everything except the token; only the server (service role) writes.
revoke all on public.social_accounts from anon, authenticated;
grant select (id, user_id, business_id, provider, external_id, username, name, avatar_url, page_id, token_expires_at, created_at, updated_at)
  on public.social_accounts to authenticated;
grant delete on public.social_accounts to authenticated;

alter table public.calendar_items
  add column if not exists video_url text,
  add column if not exists published_at timestamptz,
  add column if not exists external_media_id text,
  add column if not exists external_permalink text,
  add column if not exists publish_error text;
