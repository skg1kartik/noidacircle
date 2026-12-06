-- NoidaCircle initial database schema
-- Run the entire file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (char_length(username) between 3 and 24),
  avatar_url text,
  bio text check (bio is null or char_length(bio) <= 240),
  karma integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.sectors (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  sector_id uuid references public.sectors(id),
  title text not null check (char_length(title) between 4 and 200),
  body text not null default '' check (char_length(body) <= 10000),
  category text not null default 'Local News',
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_comment_id uuid references public.comments(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

create table if not exists public.votes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  vote smallint not null check (vote in (-1, 1)),
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table if not exists public.sector_subscriptions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  sector_id uuid not null references public.sectors(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, sector_id)
);

create table if not exists public.saved_posts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'pending' check (status in ('pending', 'reviewing', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  check (post_id is not null or comment_id is not null)
);

create index if not exists posts_created_at_idx on public.posts(created_at desc);
create index if not exists posts_sector_created_idx on public.posts(sector_id, created_at desc);
create index if not exists comments_post_created_idx on public.comments(post_id, created_at);
create index if not exists votes_post_idx on public.votes(post_id);

-- Automatically create a public profile whenever a user registers.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_name text;
  candidate text;
  suffix integer := 0;
begin
  base_name := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', split_part(coalesce(new.email, 'neighbor'), '@', 1)), '[^a-z0-9_]', '', 'g'));
  base_name := trim(both '_' from base_name);
  if char_length(base_name) < 3 then base_name := 'neighbor'; end if;
  base_name := left(base_name, 18);
  candidate := base_name;
  while exists (select 1 from public.profiles where username = candidate) loop
    suffix := suffix + 1;
    candidate := left(base_name, 18) || suffix::text;
  end loop;
  insert into public.profiles(id, username)
  values (new.id, candidate)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Row-level security
alter table public.profiles enable row level security;
alter table public.sectors enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.votes enable row level security;
alter table public.sector_subscriptions enable row level security;
alter table public.saved_posts enable row level security;
alter table public.reports enable row level security;

drop policy if exists "Profiles are public" on public.profiles;
create policy "Profiles are public" on public.profiles for select using (true);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "Users create own profile" on public.profiles;
create policy "Users create own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);

drop policy if exists "Sectors readable" on public.sectors;
create policy "Sectors readable" on public.sectors for select using (true);

drop policy if exists "Posts readable" on public.posts;
create policy "Posts readable" on public.posts for select using (true);
drop policy if exists "Signed-in users create posts" on public.posts;
create policy "Signed-in users create posts" on public.posts for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "Authors edit posts" on public.posts;
create policy "Authors edit posts" on public.posts for update to authenticated using (auth.uid() = author_id) with check (auth.uid() = author_id);
drop policy if exists "Authors delete posts" on public.posts;
create policy "Authors delete posts" on public.posts for delete to authenticated using (auth.uid() = author_id);

 drop policy if exists "Comments readable" on public.comments;
create policy "Comments readable" on public.comments for select using (true);
drop policy if exists "Signed-in users comment" on public.comments;
create policy "Signed-in users comment" on public.comments for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "Authors edit comments" on public.comments;
create policy "Authors edit comments" on public.comments for update to authenticated using (auth.uid() = author_id) with check (auth.uid() = author_id);
drop policy if exists "Authors delete comments" on public.comments;
create policy "Authors delete comments" on public.comments for delete to authenticated using (auth.uid() = author_id);

drop policy if exists "Votes readable" on public.votes;
create policy "Votes readable" on public.votes for select using (true);
drop policy if exists "Users manage own votes" on public.votes;
create policy "Users manage own votes" on public.votes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Subscriptions readable" on public.sector_subscriptions;
create policy "Subscriptions readable" on public.sector_subscriptions for select using (true);
drop policy if exists "Users manage subscriptions" on public.sector_subscriptions;
create policy "Users manage subscriptions" on public.sector_subscriptions for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own saved posts" on public.saved_posts;
create policy "Users manage own saved posts" on public.saved_posts for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users submit reports" on public.reports;
create policy "Users submit reports" on public.reports for insert to authenticated with check (auth.uid() = reporter_id);
drop policy if exists "Users see own reports" on public.reports;
create policy "Users see own reports" on public.reports for select to authenticated using (auth.uid() = reporter_id);


-- Table privileges are still constrained by the RLS policies above.
grant select on public.profiles, public.sectors, public.posts, public.comments, public.votes to anon, authenticated;
grant insert, update, delete on public.profiles, public.posts, public.comments, public.votes, public.sector_subscriptions, public.saved_posts, public.reports to authenticated;
grant select, insert, update, delete on public.sector_subscriptions, public.saved_posts, public.reports to authenticated;

insert into public.sectors(name, slug) values
('Sector 18','sector-18'), ('Sector 62','sector-62'), ('Sector 50','sector-50'),
('Sector 137','sector-137'), ('Sector 12','sector-12'), ('Sector 75','sector-75'),
('Sector 76','sector-76'), ('Sector 150','sector-150'), ('Greater Noida','greater-noida'),
('Noida Extension','noida-extension'), ('Noida Expressway','noida-expressway')
on conflict (name) do nothing;
