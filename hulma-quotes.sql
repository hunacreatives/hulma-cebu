-- Hulma admin: Quotes (costing and quotations).
-- Run once in the Supabase SQL editor, after hulma-admin.sql. Safe to re-run.
--
-- Everything here is admin-only: no public read, because it holds supplier
-- prices and markup. Uses the same is_site_admin() check as the website admin.

-- ---------------------------------------------------------------- tables

create table if not exists public.quote_suppliers (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  contact    text,          -- contact person
  phone      text,
  email      text,
  notes      text,
  active     boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row per material, in the unit the formulas use (kg, L, m², pc, m).
create table if not exists public.quote_materials (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  kind       text not null default 'other',   -- glass | resin | gelcoat | other
  unit       text not null default 'kg',
  notes      text,
  active     boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Price history. The newest row per material + supplier is the current price.
-- price is per purchase unit ("drum", "roll"); units_per_purchase says how many
-- of the material's unit are in it, so the cost per kg / m² is price / units.
create table if not exists public.quote_prices (
  id                 uuid primary key default gen_random_uuid(),
  material_id        uuid not null references public.quote_materials(id) on delete cascade,
  supplier_id        uuid not null references public.quote_suppliers(id) on delete cascade,
  price              numeric(14,2) not null check (price >= 0),
  purchase_unit      text,
  units_per_purchase numeric(14,4) not null default 1 check (units_per_purchase > 0),
  effective_date     date not null default current_date,
  created_at         timestamptz not null default now()
);
create index if not exists quote_prices_lookup
  on public.quote_prices (material_id, supplier_id, effective_date desc, created_at desc);

-- Saved build recipes. lines = [{material_id, method, layers, gsm, rate, waste_pct}]
create table if not exists public.quote_profiles (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  category        text not null default 'panel',   -- panel | slab | artwork | custom
  description     text,
  area_factor     numeric(8,3) not null default 1, -- surface area ÷ (L × W); above 1 for 3D pieces
  lines           jsonb not null default '[]',
  labor_per_m2    numeric(14,2) not null default 0,
  labor_per_piece numeric(14,2) not null default 0,
  active          boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create sequence if not exists public.quote_number_seq;

-- A quote keeps a full copy of what it was priced with (data.snapshot), so new
-- supplier prices never change a quote that was already made.
create table if not exists public.quotes (
  id             uuid primary key default gen_random_uuid(),
  number         text not null default ('Q-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.quote_number_seq')::text, 4, '0')),
  revision       int not null default 1,
  parent_id      uuid references public.quotes(id) on delete set null,
  status         text not null default 'draft',  -- draft | sent | approved | declined
  client_name    text,
  client_company text,
  client_email   text,
  client_phone   text,
  project_name   text,
  category       text,
  data           jsonb not null default '{}',
  total_cost     numeric(14,2) not null default 0,
  selling_price  numeric(14,2) not null default 0,
  grand_total    numeric(14,2) not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (number, revision)
);

-- Default markup, VAT, quote validity and terms. One row per key ('defaults').
create table if not exists public.quote_settings (
  key        text primary key,
  value      jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

-- Actual costs: what a finished project really used. One row per project.
-- data = {pieces:[{description,qty,length,width,unit}], materials:[{material_id,name,qty,unit,size,size_unit,cost}],
--         labor:[{label,people,hours}], laborRate, notes}
create table if not exists public.quote_jobs (
  id          uuid primary key default gen_random_uuid(),
  name        text not null default '',
  client      text,
  category    text not null default 'panel',   -- panel | slab | artwork | custom, averaged per category
  basis       text not null default 'sqm',     -- sqm | lnm: measured per m² or per linear metre
  finished_on date,
  quote_id    uuid references public.quotes(id) on delete set null,
  description text,
  data        jsonb not null default '{}',
  total_cost  numeric(14,2) not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------- updated_at

do $$
declare t text;
begin
  foreach t in array array['quote_suppliers','quote_materials','quote_profiles','quotes','quote_settings','quote_jobs'] loop
    execute format('drop trigger if exists touch_updated_at on public.%I', t);
    execute format('create trigger touch_updated_at before update on public.%I
                    for each row execute function public.site_touch_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------- access

do $$
declare t text;
begin
  foreach t in array array['quote_suppliers','quote_materials','quote_prices','quote_profiles','quotes','quote_settings','quote_jobs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "admin all" on public.%I', t);
    execute format('create policy "admin all" on public.%I for all to authenticated
                    using (public.is_site_admin()) with check (public.is_site_admin())', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

revoke all on sequence public.quote_number_seq from anon;
grant usage on sequence public.quote_number_seq to authenticated;

-- ---------------------------------------------------------------- defaults

insert into public.quote_settings (key, value)
values ('defaults', '{"markupPct":30,"ownerMarkupPct":0,"vatMode":"none","vatPct":12,"staleDays":90,"validDays":30,"terms":"50% down payment to start fabrication, balance before delivery.\nPrices are valid for 30 days from the date of this quotation.\nDelivery and installation outside Metro Cebu are quoted separately."}')
on conflict (key) do nothing;

notify pgrst, 'reload schema';
