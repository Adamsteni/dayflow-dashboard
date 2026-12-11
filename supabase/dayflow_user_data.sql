-- Dayflow's account data table. This does not modify existing app tables.
create table if not exists public.dayflow_user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.dayflow_user_data enable row level security;

revoke all on public.dayflow_user_data from anon, public;
grant select, insert, update on public.dayflow_user_data to authenticated;

drop policy if exists "Dayflow users read own data" on public.dayflow_user_data;
create policy "Dayflow users read own data"
  on public.dayflow_user_data for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Dayflow users create own data" on public.dayflow_user_data;
create policy "Dayflow users create own data"
  on public.dayflow_user_data for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Dayflow users update own data" on public.dayflow_user_data;
create policy "Dayflow users update own data"
  on public.dayflow_user_data for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
