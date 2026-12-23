-- Beast Crew: Material Highlights (adds Sturdy Display Base).
-- Run once in the Supabase SQL editor. Safe to run again.

alter table public.site_projects
  add column if not exists highlights jsonb not null default '[]';

update public.site_projects
set highlights = '[{"icon":"brick-wall","title":"Travertine Look","text":"The look of travertine stone"},{"icon":"feather","title":"Lightweight","text":"Light enough to move when the layout changes"},{"icon":"ruler","title":"Made to Order","text":"Sized for the store''s displays"},{"icon":"shield-check","title":"Sturdy Display Base","text":"Strong enough to hold products steady"}]'::jsonb
where slug = 'beast-crew';

notify pgrst, 'reload schema';
