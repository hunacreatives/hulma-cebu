-- Happy Play Cafe, SM JMall gallery:
--   * removes two Robinsons Galleria photos (new-hulma_16 and new-hulma_18)
--   * order: Interior Setup (new-hulma_12) first, Installation View (new-hulma_11)
--     4th, the rest in their current order
--   * sets the Material Highlights (adds Custom Wave Shape)
-- Run once in the Supabase SQL editor. Safe to run again.

update public.site_projects p
set gallery = (
  select coalesce(jsonb_agg(g order by
    case
      when g->>'src' like '%new-hulma_12.webp' then 1
      when g->>'src' like '%new-hulma_7.webp'  then 2
      when g->>'src' like '%new-hulma_8.webp'  then 3
      when g->>'src' like '%new-hulma_11.webp' then 4
      when g->>'src' like '%new-hulma_9.webp'  then 5
      when g->>'src' like '%new-hulma_10.webp' then 6
      else 7
    end, ord), '[]'::jsonb)
  from jsonb_array_elements(p.gallery) with ordinality as t(g, ord)
  where g->>'src' not like '%new-hulma_16.webp'
    and g->>'src' not like '%new-hulma_18.webp'
)
where p.slug = 'happy-play-cafe-sm-jmall';

-- Material Highlights for this project.
alter table public.site_projects
  add column if not exists highlights jsonb not null default '[]';

update public.site_projects
set highlights = '[{"icon":"spline","title":"Smooth Curves","text":"Molded curves with no sharp edges for kids"},{"icon":"shapes","title":"Custom Wave Shape","text":"Molded into a wave that winds down from the deck"},{"icon":"shield-check","title":"Built Tough","text":"Strong enough for a busy play cafe"},{"icon":"spray-can","title":"Easy to Clean","text":"A smooth surface that wipes down quickly"}]'::jsonb
where slug = 'happy-play-cafe-sm-jmall';

notify pgrst, 'reload schema';
