-- PulseCoach Fitness-Coach App — Hardened Supabase Postgres Schema
-- Ausführen im Supabase SQL Editor oder via Supabase Migration

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default 'Athlet',
  goal text not null default 'muskelaufbau',
  weekly_goal integer not null default 3 check (weekly_goal between 1 and 7),
  streak_mode text not null default 'weekly' check (streak_mode in ('weekly', 'daily')),
  weight_unit text not null default 'kg' check (weight_unit in ('kg', 'lbs')),
  default_rest_seconds integer not null default 90,
  auto_start_rest_timer boolean not null default true,
  theme text not null default 'dark-carbon',
  body_weight_kg numeric(5,2),
  height_cm integer,
  age integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.custom_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  muscle_group text not null,
  secondary_muscles text[] not null default '{}',
  equipment text not null,
  difficulty text not null default 'anfaenger',
  instructions text[] not null default '{}',
  tips text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text not null default '',
  muscle_focus text[] not null default '{}',
  exercise_ids text[] not null default '{}',
  estimated_minutes integer not null default 45,
  created_at timestamptz not null default now()
);

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  plan_id text,
  started_at timestamptz not null,
  completed_at timestamptz not null default now(),
  duration_seconds integer not null default 0,
  notes text,
  exercises jsonb not null default '[]'::jsonb,
  total_volume numeric(12,2) not null default 0,
  total_sets integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_workouts_user_completed on public.workouts (user_id, completed_at desc);
create index if not exists idx_custom_exercises_user on public.custom_exercises (user_id);
create index if not exists idx_workout_plans_user on public.workout_plans (user_id);

-- Automatic profile creation on user signup (hardened search_path)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email, 'Athlet'), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Enable RLS on all exposed public tables
alter table public.profiles enable row level security;
alter table public.custom_exercises enable row level security;
alter table public.workout_plans enable row level security;
alter table public.workouts enable row level security;

-- Explicit grants for authenticated role (Data API access)
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.custom_exercises to authenticated;
grant select, insert, update, delete on public.workout_plans to authenticated;
grant select, insert, update, delete on public.workouts to authenticated;

-- RLS Policies: profiles
create policy "Users can view own profile" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can insert own profile" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- RLS Policies: custom_exercises
create policy "Users can view own custom exercises" on public.custom_exercises
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own custom exercises" on public.custom_exercises
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own custom exercises" on public.custom_exercises
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own custom exercises" on public.custom_exercises
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- RLS Policies: workout_plans
create policy "Users can view own workout plans" on public.workout_plans
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own workout plans" on public.workout_plans
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own workout plans" on public.workout_plans
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own workout plans" on public.workout_plans
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- RLS Policies: workouts
create policy "Users can view own workouts" on public.workouts
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own workouts" on public.workouts
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own workouts" on public.workouts
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own workouts" on public.workouts
  for delete to authenticated
  using ((select auth.uid()) = user_id);
