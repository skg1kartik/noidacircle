-- NoidaCircle Phase 2 additive migration
-- Run this AFTER supabase/schema.sql in Supabase SQL Editor.

alter table public.posts
  add column if not exists is_anonymous boolean not null default false;

-- Store the post type separately from its topic/category so feeds can evolve.
alter table public.posts
  add column if not exists post_type text not null default 'discussion'
  check (post_type in ('discussion', 'question', 'alert', 'civic_issue', 'marketplace'));

alter table public.posts
  add column if not exists location_label text;

create index if not exists posts_type_created_idx
  on public.posts(post_type, created_at desc);

-- Civic reports are linked to a public post, while maintaining a trackable workflow.
create table if not exists public.civic_issues (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null unique references public.posts(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  sector_id uuid references public.sectors(id),
  issue_type text not null check (char_length(issue_type) between 3 and 80),
  status text not null default 'reported'
    check (status in ('reported', 'community_confirmed', 'submitted_to_authority', 'in_progress', 'resolved', 'closed')),
  authority_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.civic_issues enable row level security;
drop policy if exists "Civic issues are publicly readable" on public.civic_issues;
create policy "Civic issues are publicly readable"
  on public.civic_issues for select using (true);
drop policy if exists "Authenticated users can submit civic issues" on public.civic_issues;
create policy "Authenticated users can submit civic issues"
  on public.civic_issues for insert to authenticated
  with check (auth.uid() = reporter_id);

grant select on public.civic_issues to anon, authenticated;
grant insert on public.civic_issues to authenticated;

-- Basic index for the moderation queue.
create index if not exists reports_status_created_idx
  on public.reports(status, created_at desc);

-- Public content can be read, but only the reporting user can create their report.
-- Moderation status changes should be performed by a trusted server/admin workflow,
-- not by public clients.
