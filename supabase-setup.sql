-- Vehli Janta: cloud sync tables
-- Paste this whole file into Supabase > SQL Editor > New query, then press "Run".
-- It is safe to run again: it only creates what is missing and resets the rules.

-- 1) One row per person, holding the whole app state as JSON.
create table if not exists public.app_state (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  state      jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2) Shelf photos (small, already shrunk by the app), one row per photo.
create table if not exists public.photos (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id         text not null,
  data       text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- 3) Every update gets a fresh timestamp. The app uses it to notice
--    "another device saved something since I last looked".
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists app_state_touch on public.app_state;
create trigger app_state_touch before update on public.app_state
  for each row execute function public.touch_updated_at();

-- 4) Row-level security: each signed-in person only ever sees and changes their own rows.
alter table public.app_state enable row level security;
alter table public.photos    enable row level security;

drop policy if exists "own state" on public.app_state;
create policy "own state" on public.app_state for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "own photos" on public.photos;
create policy "own photos" on public.photos for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- 5) Let signed-in users reach these tables through the API (RLS above still applies).
--    Logged-out visitors ("anon") get nothing.
grant select, insert, update, delete on public.app_state to authenticated;
grant select, insert, update, delete on public.photos    to authenticated;
revoke all on public.app_state from anon;
revoke all on public.photos    from anon;
