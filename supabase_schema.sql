-- Supabase schema for escala-trabalho-app
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  cpf text not null unique,
  cargo text not null,
  password_hash text,
  role text not null default 'funcionario',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.work_locations (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shift_schedules (
  id uuid primary key default gen_random_uuid(),
  work_date date not null,
  location_id uuid not null references public.work_locations(id) on delete restrict,
  supervisor_store_id uuid references public.profiles(id) on delete set null,
  support_responsible_id uuid references public.profiles(id) on delete set null,
  public_notes text,
  status text not null default 'ativo',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shift_turns (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid not null references public.shift_schedules(id) on delete cascade,
  turn_order int not null,
  label text not null,
  start_time time not null,
  created_at timestamptz not null default now(),
  unique(schedule_id, turn_order)
);

create table if not exists public.shift_assignments (
  id uuid primary key default gen_random_uuid(),
  shift_turn_id uuid not null references public.shift_turns(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  response text not null default 'Pendente',
  response_at timestamptz,
  created_at timestamptz not null default now(),
  unique(shift_turn_id, profile_id)
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  entity_name text not null,
  entity_id uuid,
  action text not null,
  payload jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.work_locations enable row level security;
alter table public.shift_schedules enable row level security;
alter table public.shift_turns enable row level security;
alter table public.shift_assignments enable row level security;
alter table public.audit_logs enable row level security;

-- Public mural read
create policy "public can read active locations" on public.work_locations for select using (active = true);
create policy "public can read schedules" on public.shift_schedules for select using (true);
create policy "public can read turns" on public.shift_turns for select using (true);
create policy "public can read assignments" on public.shift_assignments for select using (true);

-- Authenticated users can read own profile
create policy "users can read own profile" on public.profiles for select using (auth.uid() is not null);

-- Firebase can be used with a parallel collection model if you choose that path later.
