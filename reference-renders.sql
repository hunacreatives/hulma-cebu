-- Adds the 3D design references to two galleries:
--   * Dosage: "Design Model", right after "Kiosk Overview"
--   * Kenjelo Farm: "Design Model", last
-- Run once in the Supabase SQL editor. Safe to run again.

-- Dosage
update public.site_projects p
set gallery = (
  select coalesce(jsonb_agg(x.g order by x.ord, x.sub), '[]'::jsonb)
  from (
    select g, ord, 0 as sub
    from jsonb_array_elements(p.gallery) with ordinality as t(g, ord)
    where g->>'src' not like '%dosage-kiosk-3d-design.webp'
    union all
    select '{"src":"/images/dosage-kiosk-3d-design.webp","caption":"Design Model"}'::jsonb,
           coalesce((
             select ord
             from jsonb_array_elements(p.gallery) with ordinality as t(g, ord)
             where g->>'src' like '%new-hulma-.webp'
             limit 1
           ), 999999),
           1
  ) x
)
where p.slug = 'dosage';

-- Kenjelo Farm
update public.site_projects p
set gallery = (
  select coalesce(jsonb_agg(g order by ord), '[]'::jsonb)
  from jsonb_array_elements(p.gallery) with ordinality as t(g, ord)
  where g->>'src' not like '%kenjelo-fountain-3d-design.webp'
) || '[{"src":"/images/kenjelo-fountain-3d-design.webp","caption":"Design Model"}]'::jsonb
where p.slug = 'kenjelo-farm-recreations-resorts';

notify pgrst, 'reload schema';
