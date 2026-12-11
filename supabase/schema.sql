
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric(12,2) not null check (price >= 0),
  colors text[] not null default '{}',
  description text not null default '',
  images text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.admins enable row level security;

create policy "Public can view active products"
on public.products for select
using (active = true);

create policy "Admins can read admin list"
on public.admins for select to authenticated
using (user_id = auth.uid());

create policy "Admins can insert products"
on public.products for insert to authenticated
with check (
  exists (
    select 1 from public.admins
    where user_id = auth.uid()
  )
);

create policy "Admins can update products"
on public.products for update to authenticated
using (
  exists (
    select 1 from public.admins
    where user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.admins
    where user_id = auth.uid()
  )
);

create policy "Admins can delete products"
on public.products for delete to authenticated
using (
  exists (
    select 1 from public.admins
    where user_id = auth.uid()
  )
);

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Admins upload product images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'product-images'
  and exists (
    select 1 from public.admins
    where user_id = auth.uid()
  )
);

create policy "Admins delete product images"
on storage.objects for delete to authenticated
using (
  bucket_id = 'product-images'
  and exists (
    select 1 from public.admins
    where user_id = auth.uid()
  )
);
