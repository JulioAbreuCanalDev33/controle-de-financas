-- Controle de Finanças - schema opcional para Supabase
-- O app funciona localmente sem isso. Use este schema se quiser sincronização na nuvem.
-- Execute no SQL Editor do projeto Supabase.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#888888',
  icon text not null default '•',
  type text not null check (type in ('income','expense','both')),
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  description text not null,
  amount numeric(12,2) not null check (amount >= 0),
  type text not null check (type in ('income','expense')),
  category_id uuid references public.categories(id) on delete set null,
  date date not null default current_date,
  status text not null default 'paid' check (status in ('paid','pending')),
  method text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  due_date date,
  priority text not null default 'media' check (priority in ('baixa','media','alta')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  month text not null, -- YYYY-MM
  limit_amount numeric(12,2) not null check (limit_amount >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, category_id, month)
);

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.tasks enable row level security;
alter table public.budgets enable row level security;

-- Profiles
drop policy if exists "profiles own" on public.profiles;
create policy "profiles own" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

-- Categories
drop policy if exists "categories own" on public.categories;
create policy "categories own" on public.categories for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Transactions
drop policy if exists "transactions own" on public.transactions;
create policy "transactions own" on public.transactions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Tasks
drop policy if exists "tasks own" on public.tasks;
create policy "tasks own" on public.tasks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Budgets
drop policy if exists "budgets own" on public.budgets;
create policy "budgets own" on public.budgets for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name) values (new.id, coalesce(new.raw_user_meta_data->>'name', 'Usuário'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
