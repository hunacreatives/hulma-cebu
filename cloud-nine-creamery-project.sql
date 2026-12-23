-- New project: Cloud Nine Creamery.
-- Adds it to the end of the Projects list, or updates it if it's already there.
-- Run once in the Supabase SQL editor. Safe to run again.

alter table public.site_projects
  add column if not exists highlights jsonb not null default '[]';

insert into public.site_projects
  (slug, name, location, map_query, category, year, status, project_type, scope,
   description, cover_image, cover_position, gallery, highlights, featured, dark_header,
   sort_order, published)
values (
  'cloud-nine-creamery', 'Cloud Nine Creamery', 'Astra Center, AS Fortuna St, Mandaue City, Cebu', 'Astra Center AS Fortuna Mandaue City Cebu Philippines', 'Commercial',
  '2026', 'Completed', 'Fiberglass Stone Countertop', 'Fabrication / Installation',
  'A fiberglass stone countertop for Cloud Nine Creamery at Astra Center, Mandaue City, made with Otzo Design Studio. The counter wraps around the ice cream display in a soft pink, marble-like pattern, with a smooth laminated top and buffed sides.',
  '/images/cloud-nine-creamery-01.webp', 'center',
  '[{"src":"/images/cloud-nine-creamery-01.webp","caption":"Marble-Look Counter"},{"src":"/images/cloud-nine-creamery-02.webp","caption":"Curved Counter Front"},{"src":"/images/cloud-nine-creamery-03.webp","caption":"Stone Pattern Up Close"},{"src":"/images/cloud-nine-creamery-04.webp","caption":"Counter and Ice Cream Display"},{"src":"/images/cloud-nine-creamery-05.webp","caption":"Rounded Counter End"},{"src":"/images/cloud-nine-creamery-06.webp","caption":"Counter Beside the Pastry Case"},{"src":"/images/cloud-nine-creamery-07.webp","caption":"Counter From the Seating Area"}]'::jsonb,
  '[{"icon":"layers","title":"Marble-Look Surface","text":"Soft pink veining with the look of natural stone"},{"icon":"spline","title":"Curved Counter","text":"Molded to wrap around the display in one smooth curve"},{"icon":"spray-can","title":"Easy to Clean","text":"A laminated top that wipes clean after spills"},{"icon":"feather","title":"Lighter Than Stone","text":"No heavy stone slabs to bring into the mall"}]'::jsonb,
  false, false,
  coalesce((select max(sort_order) + 1 from public.site_projects), 0),
  true
)
on conflict (slug) do update set
  name = excluded.name, location = excluded.location, map_query = excluded.map_query,
  category = excluded.category, year = excluded.year, status = excluded.status,
  project_type = excluded.project_type, scope = excluded.scope, description = excluded.description,
  cover_image = excluded.cover_image, cover_position = excluded.cover_position,
  gallery = excluded.gallery, highlights = excluded.highlights;

notify pgrst, 'reload schema';
