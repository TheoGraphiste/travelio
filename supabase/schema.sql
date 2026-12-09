-- Travelio user-owned data. Run in the Supabase SQL Editor.
create table if not exists public.travelio_country_states (
  user_id uuid not null references auth.users(id) on delete cascade,
  country_name text not null,
  status text not null check (status in ('visited', 'wishlist')),
  updated_at timestamptz not null default now(),
  primary key (user_id, country_name)
);

create table if not exists public.travelio_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination text not null,
  duration_days integer not null check (duration_days between 1 and 30),
  budget_eur integer not null check (budget_eur between 100 and 100000),
  interests text[] not null default '{}',
  itinerary jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.travelio_country_states enable row level security;
alter table public.travelio_plans enable row level security;

drop policy if exists "Users can read their country states" on public.travelio_country_states;
create policy "Users can read their country states"
  on public.travelio_country_states for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "Users can insert their country states" on public.travelio_country_states;
create policy "Users can insert their country states"
  on public.travelio_country_states for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update their country states" on public.travelio_country_states;
create policy "Users can update their country states"
  on public.travelio_country_states for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Users can remove their country states" on public.travelio_country_states;
create policy "Users can remove their country states"
  on public.travelio_country_states for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can read their travel plans" on public.travelio_plans;
create policy "Users can read their travel plans"
  on public.travelio_plans for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "Users can save their travel plans" on public.travelio_plans;
create policy "Users can save their travel plans"
  on public.travelio_plans for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete their travel plans" on public.travelio_plans;
create policy "Users can delete their travel plans"
  on public.travelio_plans for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.travelio_country_states to authenticated;
grant select, insert, delete on public.travelio_plans to authenticated;
