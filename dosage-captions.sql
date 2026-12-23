-- Dosage Kiosk: gallery captions that match each photo.
-- Run once in the Supabase SQL editor. Only photos found by file name are
-- changed; anything else in the gallery is left as it is.

update public.site_projects p
set gallery = (
  select jsonb_agg(
    case
      when g->>'src' like '%new-hulma_5.webp' then jsonb_set(g, '{caption}', '"Dosage Signage"')
      when g->>'src' like '%new-hulma-.webp'  then jsonb_set(g, '{caption}', '"Kiosk Overview"')
      when g->>'src' like '%new-hulma_1.webp' then jsonb_set(g, '{caption}', '"Rock Corner"')
      when g->>'src' like '%new-hulma_2.webp' then jsonb_set(g, '{caption}', '"Counter Seating"')
      when g->>'src' like '%new-hulma_3.webp' then jsonb_set(g, '{caption}', '"Rock Texture Detail"')
      when g->>'src' like '%new-hulma_4.webp' then jsonb_set(g, '{caption}', '"Seats and Rock Wall"')
      when g->>'src' like '%new-hulma_6.webp' then jsonb_set(g, '{caption}', '"Counter Edge and Lighting"')
      else g
    end
    order by ord
  )
  from jsonb_array_elements(p.gallery) with ordinality as t(g, ord)
)
where p.slug = 'dosage';
