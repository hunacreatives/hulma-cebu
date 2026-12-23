-- Jpark location fix for both Jpark project pages.
-- Run once in the Supabase SQL editor. Safe to run again.

update public.site_projects
  set location = 'Maribago, Lapu-Lapu City, Cebu'
  where slug in ('jpark-island-resort-waterpark', 'jpark-island-resort-waterpark-casino');

select slug, location from public.site_projects
  where slug in ('jpark-island-resort-waterpark', 'jpark-island-resort-waterpark-casino');
