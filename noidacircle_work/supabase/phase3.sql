-- NoidaCircle Phase 3 additive migration (optional, UI redesign)
-- Adds sectors that the redesigned sector navigation links to. Safe to re-run.
insert into public.sectors(name, slug) values
  ('Greater Noida West', 'greater-noida-west')
on conflict (name) do nothing;
