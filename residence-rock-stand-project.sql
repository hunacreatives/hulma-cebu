-- New project: Private Residence - Rock Table Stand (Mandaue City).
-- Adds it to the end of the Projects list. Run once in the Supabase SQL editor.
-- Safe to run again: if the project is already there, nothing changes.

alter table public.site_projects
  add column if not exists highlights jsonb not null default '[]';

insert into public.site_projects
  (slug, name, location, map_query, category, year, status, project_type, scope,
   description, cover_image, cover_position, gallery, highlights, featured, dark_header,
   sort_order, published)
select
  'private-residence-rock-table-stand',
  'Private Residence - Rock Table Stand',
  'Mandaue City, Cebu',
  'Mandaue City Cebu Philippines',
  'Residential',
  '2026',
  'Completed',
  'Fiberglass Rock Stand',
  'Fabrication / Installation',
  'A fiberglass rock stand for a dining table in a private home in Mandaue City. It''s sculpted and finished to look like a rough natural boulder, and sits under the curved staircase beside the kitchen.',
  '/images/residence-rock-table-stand.webp',
  'center 70%',
  '[{"src":"/images/residence-rock-table-stand.webp","caption":"Rock Stand Under the Staircase"},{"src":"/images/residence-rock-table-stand-closeup.webp","caption":"Rock Texture Up Close"}]'::jsonb,
  '[{"icon":"mountain","title":"Natural Rock Look","text":"Sculpted to look like a rough natural boulder"},{"icon":"layers","title":"Stone Texture","text":"A coarse, layered surface in warm stone tones"},{"icon":"feather","title":"Lighter Than Stone","text":"Far easier to bring in and place than real rock"},{"icon":"ruler","title":"Made to Fit","text":"Sized to the table and the step it sits on"}]'::jsonb,
  false,
  false,
  coalesce((select max(sort_order) + 1 from public.site_projects), 0),
  true
on conflict (slug) do nothing;

-- If the project was already added, bring its gallery up to date (adds the close-up as photo 2).
update public.site_projects
set gallery = '[{"src":"/images/residence-rock-table-stand.webp","caption":"Rock Stand Under the Staircase"},{"src":"/images/residence-rock-table-stand-closeup.webp","caption":"Rock Texture Up Close"}]'::jsonb
where slug = 'private-residence-rock-table-stand';

notify pgrst, 'reload schema';
