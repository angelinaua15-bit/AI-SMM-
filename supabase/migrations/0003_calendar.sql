-- AI SMM Studio — content calendar

create table if not exists public.calendar_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  date date not null,
  platform text not null default 'Instagram',
  format text not null default 'Пост',
  topic text not null,
  hook text,
  goal text,
  caption text,
  image_url text,
  status text not null default 'planned' check (status in ('planned', 'ready', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists calendar_business_date_idx on public.calendar_items (business_id, date);

alter table public.calendar_items enable row level security;

drop policy if exists "own calendar" on public.calendar_items;
create policy "own calendar" on public.calendar_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
