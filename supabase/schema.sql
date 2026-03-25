-- Builder Buddy Database Schema
-- Run this in Supabase SQL Editor

-- Profiles (auto-created on signup via trigger)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  company_name text,
  phone text,
  created_at timestamptz default now()
);

alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Inspections
create table if not exists inspections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  image_url text not null,
  description text not null,
  category text not null,
  compliant boolean,
  confidence text,
  summary text,
  details text,
  relevant_standards jsonb default '[]',
  defects jsonb default '[]',
  recommendations jsonb default '[]',
  created_at timestamptz default now()
);

alter table inspections enable row level security;
create policy "Users can view own inspections" on inspections for select using (auth.uid() = user_id);
create policy "Users can insert own inspections" on inspections for insert with check (auth.uid() = user_id);

-- Storage bucket for inspection photos
-- NOTE: Create bucket 'inspection-photos' manually in Supabase dashboard
