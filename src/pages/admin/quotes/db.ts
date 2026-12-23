// The database the Quotes screens talk to.
//
// Under /admin it is Hulma's real Supabase. Under /quotes-demo it is a small
// stand-in kept in this browser's localStorage, with sample data, so the
// portal can be tried and shown without a login or any database set up.
// It covers only the query calls the Quotes screens use.
import { supabase as real } from '../../../lib/supabase';

export const DEMO_BASE = '/quotes-demo';
export const isDemo = () => typeof window !== 'undefined' && window.location.pathname.startsWith(DEMO_BASE);

/** '/quotes' → '/admin/quotes', or '/quotes-demo/quotes' in the demo. */
export const adminPath = (p: string) => `${isDemo() ? DEMO_BASE : '/admin'}${p}`;

// ---------------------------------------------------------------- demo store

const KEY = 'hulma-quotes-demo-v4';
type Row = Record<string, unknown>;
type Store = Record<string, Row[]>;

const now = () => new Date().toISOString();
const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);

function seed(): Store {
  const t = '2026-12-01T00:00:00.000Z';
  const suppliers = [
    { id: 's1', name: 'Sample Supplier A', contact: 'Sample contact', phone: '0917 000 0000', email: null, notes: 'Made-up supplier for the demo.', active: true, created_at: t, updated_at: t },
    { id: 's2', name: 'Sample Supplier B', contact: null, phone: '0918 000 0000', email: null, notes: 'Made-up supplier for the demo.', active: true, created_at: t, updated_at: t },
  ];
  const materials = [
    { id: 'm1', name: 'Chopped strand mat 450 gsm', kind: 'glass', unit: 'kg', notes: null, active: true, created_at: t, updated_at: t },
    { id: 'm2', name: 'Polyester resin', kind: 'resin', unit: 'kg', notes: null, active: true, created_at: t, updated_at: t },
    { id: 'm3', name: 'Gelcoat, white', kind: 'gelcoat', unit: 'kg', notes: null, active: true, created_at: t, updated_at: t },
    { id: 'm4', name: 'Woven roving 600 gsm', kind: 'glass', unit: 'kg', notes: null, active: true, created_at: t, updated_at: t },
  ];
  const price = (id: string, material_id: string, supplier_id: string, p: number, unit: string, qty: number, date: string) => ({
    id, material_id, supplier_id, price: p, purchase_unit: unit, units_per_purchase: qty, effective_date: date, created_at: `${date}T00:00:00.000Z`,
  });
  const prices = [
    price('p1', 'm1', 's1', 4500, 'roll', 30, '2026-12-01'),
    price('p2', 'm2', 's1', 39600, 'drum', 220, '2026-12-01'),
    price('p3', 'm2', 's2', 41800, 'drum', 220, '2026-06-10'),
    price('p4', 'm3', 's2', 5200, 'pail', 20, '2026-11-15'),
    price('p5', 'm4', 's1', 5400, 'roll', 30, '2026-12-01'),
  ];
  const profiles = [
    {
      id: 'pr1', name: 'Wall panel, standard (sample)', category: 'panel', description: 'Sample recipe, not a Hulma spec.', area_factor: 1,
      labor_per_m2: 450, labor_per_piece: 0, active: true, created_at: t, updated_at: t,
      lines: [
        { material_id: 'm1', method: 'layers', layers: 2, gsm: 450, waste_pct: 0 },
        { material_id: 'm2', method: 'glass_ratio', rate: 2, waste_pct: 0 },
        { material_id: 'm3', method: 'per_m2', rate: 0.6, waste_pct: 0 },
      ],
    },
    {
      id: 'pr2', name: 'Rock artwork (sample)', category: 'artwork', description: 'Sample recipe, not a Hulma spec.', area_factor: 1.8,
      labor_per_m2: 1200, labor_per_piece: 0, active: true, created_at: t, updated_at: t,
      lines: [
        { material_id: 'm1', method: 'layers', layers: 2, gsm: 450, waste_pct: 0 },
        { material_id: 'm4', method: 'layers', layers: 1, gsm: 600, waste_pct: 0 },
        { material_id: 'm2', method: 'glass_ratio', rate: 2.2, waste_pct: 0 },
      ],
    },
    {
      id: 'pr3', name: 'Slab, solid (sample)', category: 'slab', description: 'Sample recipe, not a Hulma spec.', area_factor: 1,
      labor_per_m2: 600, labor_per_piece: 0, active: true, created_at: t, updated_at: t,
      lines: [
        { material_id: 'm1', method: 'layers', layers: 3, gsm: 450, waste_pct: 0 },
        { material_id: 'm2', method: 'glass_ratio', rate: 2, waste_pct: 0 },
        { material_id: 'm3', method: 'per_m2', rate: 0.6, waste_pct: 0 },
      ],
    },
  ];
  const settings = [
    {
      key: 'defaults',
      value: {
        markupPct: 30, ownerMarkupPct: 10, vatMode: 'none', vatPct: 12, staleDays: 90, validDays: 30,
        terms: '50% down payment to start fabrication, balance before delivery.\nPrices are valid for 30 days from the date of this quotation.',
      },
      updated_at: t,
    },
  ];
  // One sample quote, so the list isn't empty. No snapshot: it is priced from the
  // sample catalog when opened. Totals match that catalog: cost 30,672 + 40% markup = 42,940.
  const quotes = [
    {
      id: 'q-sample', number: 'Q-2026-0001', revision: 1, parent_id: null, status: 'draft',
      client_name: 'Sample Client', client_company: 'Sample Hotel', client_email: null, client_phone: null,
      project_name: 'Lobby wall panels (sample)', category: 'panel',
      data: {
        items: [{ id: 'i1', description: 'Fiberglass wall panel, rock finish', profileId: 'pr1', unit: 'mm', length: 2400, width: 1200, thickness: 5, qty: 10, surfaceOverride: null, extras: [], laborExtra: 0 }],
        others: [], suppliers: {}, markupPct: 30, ownerMarkupPct: 10, vatMode: 'none', vatPct: 12, validDays: 30,
        terms: settings[0].value.terms, notes: '',
      },
      total_cost: 30672, selling_price: 42940, grand_total: 42940, created_at: t, updated_at: t,
    },
  ];
  // Four finished projects, so the Actual costs averages have something to show.
  // Made-up numbers, not Hulma records.
  const mat = (id: string, material_id: string | null, name: string, qty: number, unit: string, cost: number, size = 0, size_unit = '') => ({
    id, material_id, name, qty, unit, size, size_unit, cost,
  });
  const job = (id: string, name: string, category: string, basis: string, finished_on: string, quote_id: string | null, total_cost: number, data: Row) => ({
    id, name, client: 'Sample Client', category, basis, finished_on, quote_id, description: null, data, total_cost, created_at: `${finished_on}T09:00:00.000Z`, updated_at: t,
  });
  const quote_jobs = [
    job('j1', 'Office wall panels (sample)', 'panel', 'sqm', '2026-11-20', null, 10760, {
      pieces: [{ id: 'a', description: 'wall panel', qty: 5, length: 3, width: 8, unit: 'ft' }],
      materials: [
        mat('a1', 'm1', 'Chopped strand mat 450 gsm', 11, 'kg', 150),
        mat('a2', 'm2', 'Polyester resin', 9, 'bag', 450, 2.5, 'kg'),
        mat('a3', 'm3', 'Gelcoat, white', 7, 'kg', 260),
        mat('a4', null, 'Catalyst (MEKP)', 2, 'bottle', 180),
      ],
      labor: [{ id: 'a', label: 'Molding and layup', people: 3, hours: 8 }, { id: 'b', label: 'Finishing', people: 2, hours: 6 }],
      laborRate: 80, notes: '',
    }),
    job('j2', 'Lobby wall panels (sample)', 'panel', 'sqm', '2026-12-05', 'q-sample', 27050, {
      pieces: [{ id: 'a', description: 'wall panel', qty: 10, length: 2400, width: 1200, unit: 'mm' }],
      materials: [
        mat('b1', 'm1', 'Chopped strand mat 450 gsm', 27, 'kg', 150),
        mat('b2', 'm2', 'Polyester resin', 56, 'kg', 180),
        mat('b3', 'm3', 'Gelcoat, white', 18, 'kg', 260),
        mat('b4', null, 'Catalyst (MEKP)', 4, 'bottle', 180),
      ],
      labor: [
        { id: 'a', label: 'Layup', people: 4, hours: 12 },
        { id: 'b', label: 'Finishing', people: 3, hours: 10 },
        { id: 'c', label: 'Installation', people: 2, hours: 8 },
      ],
      laborRate: 80, notes: '',
    }),
    job('j3', 'Pool rock feature (sample)', 'artwork', 'sqm', '2026-10-28', null, 14840, {
      pieces: [{ id: 'a', description: 'rock face', qty: 1, length: 3, width: 2, unit: 'm' }],
      materials: [
        mat('c1', 'm1', 'Chopped strand mat 450 gsm', 12, 'kg', 150),
        mat('c2', 'm4', 'Woven roving 600 gsm', 4, 'kg', 180),
        mat('c3', 'm2', 'Polyester resin', 38, 'kg', 180),
        mat('c4', null, 'Catalyst (MEKP)', 2, 'bottle', 180),
      ],
      labor: [{ id: 'a', label: 'Sculpting and layup', people: 3, hours: 16 }, { id: 'b', label: 'Painting', people: 2, hours: 8 }],
      laborRate: 80, notes: '',
    }),
    job('j4', 'Ceiling cove moulding (sample)', 'custom', 'lnm', '2026-12-15', null, 6560, {
      pieces: [{ id: 'a', description: 'cove moulding', qty: 20, length: 2.4, width: 0.15, unit: 'm' }],
      materials: [
        mat('d1', 'm1', 'Chopped strand mat 450 gsm', 6, 'kg', 150),
        mat('d2', 'm2', 'Polyester resin', 15, 'kg', 180),
        mat('d3', 'm3', 'Gelcoat, white', 4, 'kg', 260),
      ],
      labor: [{ id: 'a', label: 'Molding and finishing', people: 2, hours: 12 }],
      laborRate: 80, notes: '',
    }),
  ];
  return {
    quote_jobs,
    quote_suppliers: suppliers, quote_materials: materials, quote_prices: prices, quote_profiles: profiles,
    quotes, quote_settings: settings, _seq: [{ n: 1 }],
  } as unknown as Store;
}

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through to a fresh copy */
  }
  const s = seed();
  save(s);
  return s;
}
function save(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode: works for this visit only */
  }
}

/** Puts the sample data back, throwing away anything typed in the demo. */
export function resetDemo() {
  save(seed());
}

const DEFAULTS: Record<string, (store: Store) => Row> = {
  quote_suppliers: () => ({ active: true, created_at: now(), updated_at: now() }),
  quote_materials: () => ({ active: true, kind: 'other', unit: 'kg', created_at: now(), updated_at: now() }),
  quote_prices: () => ({ units_per_purchase: 1, effective_date: now().slice(0, 10), created_at: now() }),
  quote_profiles: () => ({ active: true, area_factor: 1, lines: [], labor_per_m2: 0, labor_per_piece: 0, created_at: now(), updated_at: now() }),
  quote_settings: () => ({ updated_at: now() }),
  quote_jobs: () => ({ category: 'panel', basis: 'sqm', data: {}, total_cost: 0, created_at: now(), updated_at: now() }),
  quotes: (store) => {
    // Numbering lives in the store itself, saved with the new row.
    const seq = ((store as unknown as Record<string, Row[]>)._seq ??= [{ n: 0 }])[0] as { n: number };
    seq.n += 1;
    const n = seq.n;
    return {
      number: `Q-${new Date().getFullYear()}-${String(n).padStart(4, '0')}`,
      revision: 1,
      parent_id: null,
      status: 'draft',
      data: {},
      total_cost: 0,
      selling_price: 0,
      grand_total: 0,
      created_at: now(),
      updated_at: now(),
    };
  },
};

type Result = { data: unknown; error: { message: string } | null; count?: number | null };

class DemoQuery implements PromiseLike<Result> {
  private op: 'select' | 'insert' | 'update' | 'delete' | 'upsert' = 'select';
  private payload: Row | Row[] | null = null;
  private filters: [string, unknown][] = [];
  private orders: [string, boolean][] = [];
  private limitN: number | null = null;
  private one: 'single' | 'maybe' | null = null;
  private count = false;
  private head = false;

  private table: string;
  constructor(table: string) {
    this.table = table;
  }

  select(_cols?: string, opts?: { count?: string; head?: boolean }) {
    if (opts?.count) this.count = true;
    if (opts?.head) this.head = true;
    return this;
  }
  insert(rows: Row | Row[]) {
    this.op = 'insert';
    this.payload = rows;
    return this;
  }
  upsert(rows: Row | Row[]) {
    this.op = 'upsert';
    this.payload = rows;
    return this;
  }
  update(row: Row) {
    this.op = 'update';
    this.payload = row;
    return this;
  }
  delete() {
    this.op = 'delete';
    return this;
  }
  eq(col: string, v: unknown) {
    this.filters.push([col, v]);
    return this;
  }
  order(col: string, opts?: { ascending?: boolean }) {
    this.orders.push([col, opts?.ascending !== false]);
    return this;
  }
  limit(n: number) {
    this.limitN = n;
    return this;
  }
  single() {
    this.one = 'single';
    return this;
  }
  maybeSingle() {
    this.one = 'maybe';
    return this;
  }

  private run(): Result {
    const store = load();
    const rows = (store[this.table] ??= []);
    const match = (r: Row) => this.filters.every(([c, v]) => r[c] === v);
    let out: Row[] = [];

    if (this.op === 'insert' || this.op === 'upsert') {
      const list = Array.isArray(this.payload) ? this.payload : [this.payload ?? {}];
      for (const p of list) {
        if (this.op === 'upsert' && this.table === 'quote_settings') {
          const i = rows.findIndex((r) => r.key === p.key);
          const next = { ...(DEFAULTS[this.table]?.(store) ?? {}), ...p };
          if (i >= 0) rows[i] = next;
          else rows.push(next);
          out.push(next);
          continue;
        }
        const next: Row = { id: newId(), ...(DEFAULTS[this.table]?.(store) ?? {}), ...p };
        if (this.table === 'quotes' && rows.some((r) => r.number === next.number && r.revision === next.revision)) {
          return { data: null, error: { message: 'That quote number and revision already exist.' } };
        }
        rows.push(next);
        out.push(next);
      }
    } else if (this.op === 'update') {
      for (let i = 0; i < rows.length; i++) {
        if (!match(rows[i])) continue;
        rows[i] = { ...rows[i], ...this.payload, updated_at: now() };
        out.push(rows[i]);
      }
    } else if (this.op === 'delete') {
      const gone = rows.filter(match);
      store[this.table] = rows.filter((r) => !match(r));
      // Keep the store consistent like the real foreign keys do.
      for (const g of gone) {
        if (this.table === 'quote_materials' || this.table === 'quote_suppliers') {
          const col = this.table === 'quote_materials' ? 'material_id' : 'supplier_id';
          store.quote_prices = (store.quote_prices ?? []).filter((p) => p[col] !== g.id);
        }
        if (this.table === 'quotes') {
          for (const j of store.quote_jobs ?? []) if (j.quote_id === g.id) j.quote_id = null;
        }
      }
      out = gone;
    } else {
      out = rows.filter(match);
      for (const [col, asc] of [...this.orders].reverse()) {
        out = [...out].sort((a, b) => {
          const x = a[col] as string | number;
          const y = b[col] as string | number;
          return (x === y ? 0 : x > y ? 1 : -1) * (asc ? 1 : -1);
        });
      }
      if (this.limitN !== null) out = out.slice(0, this.limitN);
    }
    if (this.op !== 'select') save(store);

    const copy = JSON.parse(JSON.stringify(out)) as Row[];
    if (this.head) return { data: null, error: null, count: copy.length };
    if (this.one === 'single') {
      return copy.length === 1 ? { data: copy[0], error: null } : { data: null, error: { message: 'Not found in the demo data.' } };
    }
    if (this.one === 'maybe') return { data: copy[0] ?? null, error: null };
    return { data: copy, error: null, count: this.count ? copy.length : null };
  }

  then<A = Result, B = never>(ok?: ((v: Result) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return Promise.resolve()
      .then(() => this.run())
      .then(ok, bad);
  }
}

const demo = { from: (table: string) => new DemoQuery(table) };

/** Same calls as the Supabase client; goes to the demo store under /quotes-demo. */
export const supabase = new Proxy(real, {
  get(target, prop, receiver) {
    if (isDemo() && prop === 'from') return demo.from;
    return Reflect.get(target, prop, receiver);
  },
}) as typeof real;
