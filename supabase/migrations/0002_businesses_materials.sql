-- AI SMM Studio — multiple businesses per user, business materials

-- ───────────────── businesses: one user can run any number of them
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null default 'Мій бізнес',
  niche text,
  description text,
  audience text,
  geography text,
  goals text[] not null default '{}',
  tone text,
  content_language text not null default 'uk',
  competitors text,
  brand_colors text,
  website text,
  instagram text,
  facebook text,
  tiktok text,
  telegram text,
  youtube text,
  linkedin text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists businesses_user_idx on public.businesses (user_id, created_at);

alter table public.profiles add column if not exists active_business_id uuid references public.businesses (id) on delete set null;
alter table public.conversations add column if not exists business_id uuid references public.businesses (id) on delete cascade;
alter table public.generations add column if not exists business_id uuid references public.businesses (id) on delete set null;
create index if not exists conversations_business_idx on public.conversations (business_id, updated_at desc);
create index if not exists generations_business_idx on public.generations (business_id, created_at desc);

-- ───────────────── materials: the business's own photos and texts for the AI to use
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  kind text not null check (kind in ('image', 'text')),
  title text,
  content text,
  url text,
  created_at timestamptz not null default now()
);
create index if not exists materials_business_idx on public.materials (business_id, created_at desc);

alter table public.businesses enable row level security;
alter table public.materials enable row level security;

drop policy if exists "own businesses" on public.businesses;
create policy "own businesses" on public.businesses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own materials" on public.materials;
create policy "own materials" on public.materials
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ───────────────── move existing single-business profiles into businesses
insert into public.businesses (
  user_id, name, niche, description, audience, geography, goals, tone, content_language,
  competitors, brand_colors, website, instagram, facebook, tiktok, telegram, youtube, linkedin, created_at
)
select p.id, coalesce(nullif(p.business_name, ''), 'Мій бізнес'), p.niche, p.description, p.audience, p.geography,
       p.goals, p.tone, p.content_language, p.competitors, p.brand_colors, p.website, p.instagram, p.facebook,
       p.tiktok, p.telegram, p.youtube, p.linkedin, p.created_at
from public.profiles p
where p.onboarded
  and not exists (select 1 from public.businesses b where b.user_id = p.id);

update public.profiles p
set active_business_id = b.id
from public.businesses b
where b.user_id = p.id and p.active_business_id is null;

update public.conversations c set business_id = p.active_business_id
from public.profiles p where p.id = c.user_id and c.business_id is null;

update public.generations g set business_id = p.active_business_id
from public.profiles p where p.id = g.user_id and g.business_id is null;
