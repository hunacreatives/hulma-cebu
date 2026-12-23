-- Happy Play Cafe, Robinsons Galleria gallery:
--   * removes the "Play Area" screenshot (12.42.45AM)
--   * adds new hulma_15 and new hulma_18
--   * renames the "Installation Detail" screenshot (12.42.54AM) to "Side View of the Slide" and puts it last
--   * sets the Material Highlights (adds Custom Spiral Shape)
-- Run once in the Supabase SQL editor. Safe to run again.

update public.site_projects p
set gallery = (
  -- everything else, in its current order
  select coalesce(jsonb_agg(g order by ord), '[]'::jsonb)
  from jsonb_array_elements(p.gallery) with ordinality as t(g, ord)
  where g->>'src' not like '%Screenshot-2026-03-26-at-12.42.45AM%'
    and g->>'src' not like '%Screenshot-2026-03-26-at-12.42.54AM%'
    and g->>'src' not like '%happy-play-cafe-robinsons-new-hulma_%'
) || '[
  {"src":"/images/happy-play-cafe-robinsons-new-hulma_15.webp","caption":"Spiral Slide"},
  {"src":"/images/happy-play-cafe-robinsons-new-hulma_18.webp","caption":"View of the Slide from the Toddlers'' Area"}
]'::jsonb || coalesce((
  -- the 12.42.54AM screenshot, renamed and moved to the end
  select jsonb_agg(jsonb_set(g, '{caption}', '"Side View of the Slide"'))
  from jsonb_array_elements(p.gallery) as t(g)
  where g->>'src' like '%Screenshot-2026-03-26-at-12.42.54AM%'
), '[]'::jsonb)
where p.slug = 'happy-play-cafe-robinsons-galleria';


-- Material Highlights for this project.
alter table public.site_projects
  add column if not exists highlights jsonb not null default '[]';

update public.site_projects
set highlights = '[{"icon":"spline","title":"Rounded Edges","text":"Molded smooth, with no sharp corners"},{"icon":"shapes","title":"Custom Spiral Shape","text":"Molded into a tight spiral that saves floor space"},{"icon":"shield-check","title":"Built Tough","text":"Holds up to a busy mall play space"},{"icon":"spray-can","title":"Easy to Clean","text":"A smooth surface that wipes down quickly"}]'::jsonb
where slug = 'happy-play-cafe-robinsons-galleria';

notify pgrst, 'reload schema';
