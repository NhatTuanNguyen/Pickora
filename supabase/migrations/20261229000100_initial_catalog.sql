-- New standalone Pickora project only. No destructive operations.
create table if not exists public.pickora_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.pickora_admins enable row level security;
revoke all on public.pickora_admins from anon, authenticated;
create or replace function public.is_pickora_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.pickora_admins a where a.user_id = auth.uid()); $$;
revoke all on function public.is_pickora_admin() from public;
grant execute on function public.is_pickora_admin() to authenticated;

create table public.products (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(id) <= 90),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and (payload->>'id') is not null and payload->>'id' = id),
  published boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
create table public.articles (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(id) <= 90),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and (payload->>'id') is not null and payload->>'id' = id),
  published boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.products enable row level security;
alter table public.articles enable row level security;
grant select on public.products, public.articles to anon, authenticated;
grant insert, update on public.products, public.articles to authenticated;
revoke delete, truncate on public.products, public.articles from anon, authenticated;
create policy "published products public" on public.products for select to anon, authenticated using (published);
create policy "published articles public" on public.articles for select to anon, authenticated using (published);
create policy "admin product select" on public.products for select to authenticated using (public.is_pickora_admin());
create policy "admin article select" on public.articles for select to authenticated using (public.is_pickora_admin());
create policy "admin product insert" on public.products for insert to authenticated with check (public.is_pickora_admin());
create policy "admin article insert" on public.articles for insert to authenticated with check (public.is_pickora_admin());
create policy "admin product update" on public.products for update to authenticated using (public.is_pickora_admin()) with check (public.is_pickora_admin());
create policy "admin article update" on public.articles for update to authenticated using (public.is_pickora_admin()) with check (public.is_pickora_admin());
create index products_published_sort_idx on public.products (sort_order,id) where published;
create index articles_published_sort_idx on public.articles (sort_order,id) where published;
