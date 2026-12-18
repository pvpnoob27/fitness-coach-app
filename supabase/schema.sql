-- PulseCoach Fitness-Coach App — Supabase Postgres Schema
-- Ausführen im Supabase SQL Editor

-- 1. User-Profile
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

-- 2. Benutzerdefinierte Übungen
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

-- 3. Trainingspläne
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

-- 4. Geloggte Workouts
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

-- Automatische Profilerstellung bei neuer Registrierung
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Row Level Security (RLS) aktivieren
alter table public.profiles enable row level security;
alter table public.custom_exercises enable row level security;
alter table public.workout_plans enable row level security;
alter table public.workouts enable row level security;

-- Policies: Jeder User sieht und bearbeitet ausschließlich eigene Daten
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can manage own custom exercises" on public.custom_exercises
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage own workout plans" on public.workout_plans
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage own workouts" on public.workouts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
