-- ============================================================
-- Midnight Misfits — Phase 1 Supabase schema
-- Apply with: supabase db push   OR   paste into the SQL editor
-- ============================================================

-- Profiles ----------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_owner_select" on public.profiles;
create policy "profiles_owner_select" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_owner_upsert" on public.profiles;
create policy "profiles_owner_upsert" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_owner_update" on public.profiles;
create policy "profiles_owner_update" on public.profiles
  for update using (auth.uid() = id);

-- Characters --------------------------------------------------
create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  slot smallint not null check (slot in (1, 2, 3)),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  unique (profile_id, slot)
);

create index if not exists characters_profile_idx
  on public.characters (profile_id);

alter table public.characters enable row level security;

drop policy if exists "characters_owner_all" on public.characters;
create policy "characters_owner_all" on public.characters
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- Settings ----------------------------------------------------
create table if not exists public.settings (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  audio jsonb not null default '{}'::jsonb,
  video jsonb not null default '{}'::jsonb,
  gameplay jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.settings enable row level security;

drop policy if exists "settings_owner_all" on public.settings;
create policy "settings_owner_all" on public.settings
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- Portraits bucket (Supabase Storage) -------------------------
-- Run once in the SQL editor or via the Storage UI:
--   insert into storage.buckets (id, name, public) values ('portraits', 'portraits', true)
--   on conflict (id) do nothing;

-- Trigger: auto-create profile when an auth user signs in -----
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  insert into public.settings (profile_id) values (new.id) on conflict (profile_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
