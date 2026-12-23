// Quotes: types, the costing formulas, and loading the price catalog.
// All money is in pesos. Dimensions are converted to metres before any formula runs.
import { supabase } from './db';

// ---------------------------------------------------------------- catalog types

export type Supplier = {
  id: string;
  name: string;
  contact: string | null;
  phone: string | null;
  email: string | null;
  notes: string | null;
  active: boolean;
};

export type MaterialKind = 'glass' | 'resin' | 'gelcoat' | 'other';
export const MATERIAL_KINDS: { value: MaterialKind; label: string }[] = [
  { value: 'glass', label: 'Fiberglass / mat' },
  { value: 'resin', label: 'Resin' },
  { value: 'gelcoat', label: 'Gelcoat / finish' },
  { value: 'other', label: 'Other' },
];
export const MATERIAL_UNITS = ['kg', 'L', 'm²', 'm', 'pc', 'gal'];

export type Material = {
  id: string;
  name: string;
  kind: MaterialKind;
  unit: string;
  notes: string | null;
  active: boolean;
};

export type PriceRow = {
  id: string;
  material_id: string;
  supplier_id: string;
  price: number;
  purchase_unit: string | null;
  units_per_purchase: number;
  effective_date: string;
  created_at: string;
};

/** How a build profile line turns dimensions into a quantity. */
export type LineMethod = 'layers' | 'per_m2' | 'glass_ratio' | 'per_m3' | 'per_piece' | 'fixed';
export const LINE_METHODS: { value: LineMethod; label: string; help: string }[] = [
  { value: 'layers', label: 'Layers of glass', help: 'kg = area × layers × gsm ÷ 1000' },
  { value: 'per_m2', label: 'Per m² of surface', help: 'qty = area × rate' },
  { value: 'glass_ratio', label: 'Ratio to glass weight', help: 'qty = glass kg × rate (e.g. 2 for 2:1 resin)' },
  { value: 'per_m3', label: 'Per m³ of volume', help: 'qty = volume × rate' },
  { value: 'per_piece', label: 'Per piece', help: 'qty = pieces × rate' },
  { value: 'fixed', label: 'Fixed per item', help: 'qty = rate, whatever the size' },
];

export type ProfileLine = {
  material_id: string;
  method: LineMethod;
  layers?: number | null;
  gsm?: number | null;
  rate?: number | null;
  waste_pct?: number | null;
};

export type ProfileCategory = 'panel' | 'slab' | 'artwork' | 'custom';
export const PROFILE_CATEGORIES: { value: ProfileCategory; label: string }[] = [
  { value: 'panel', label: 'Panel' },
  { value: 'slab', label: 'Slab' },
  { value: 'artwork', label: 'Artwork' },
  { value: 'custom', label: 'Custom' },
];

export type Profile = {
  id: string;
  name: string;
  category: ProfileCategory;
  description: string | null;
  area_factor: number;
  lines: ProfileLine[];
  labor_per_m2: number;
  labor_per_piece: number;
  active: boolean;
};

export type VatMode = 'add' | 'included' | 'none';
export type QuoteSettings = {
  /** Hulma's markup, as a % of cost. */
  markupPct: number;
  /** Masaya's markup (the owner's share), also a % of cost, added to Hulma's. */
  ownerMarkupPct: number;
  vatMode: VatMode;
  vatPct: number;
  /** Prices older than this many days get a warning. */
  staleDays: number;
  validDays: number;
  terms: string;
};
export const DEFAULT_QUOTE_SETTINGS: QuoteSettings = {
  markupPct: 30,
  ownerMarkupPct: 0,
  // Hulma is a sole proprietorship, not VAT-registered: quotes carry no VAT.
  vatMode: 'none',
  vatPct: 12,
  staleDays: 90,
  validDays: 30,
  terms: '',
};

// ---------------------------------------------------------------- the frozen catalog

/** Current price of one material from one supplier, per material unit. */
export type CurrentPrice = {
  supplierId: string;
  supplierName: string;
  perUnit: number;
  date: string;
};

/** Everything a quote is priced with, copied into the quote when it is priced. */
export type Snapshot = {
  pricedAt: string;
  materials: Record<string, { name: string; unit: string; kind: MaterialKind }>;
  profiles: Record<string, Profile>;
  /** materialId → current prices, cheapest first. */
  prices: Record<string, CurrentPrice[]>;
};

export async function loadCatalog() {
  const [s, m, p, pr, st] = await Promise.all([
    supabase.from('quote_suppliers').select('*').order('name'),
    supabase.from('quote_materials').select('*').order('name'),
    supabase.from('quote_profiles').select('*').order('category').order('name'),
    supabase
      .from('quote_prices')
      .select('*')
      .order('effective_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase.from('quote_settings').select('value').eq('key', 'defaults').maybeSingle(),
  ]);
  const error = s.error ?? m.error ?? p.error ?? pr.error ?? st.error;
  if (error) throw new Error(error.message);
  return {
    suppliers: (s.data ?? []) as Supplier[],
    materials: (m.data ?? []) as Material[],
    profiles: ((p.data ?? []) as Profile[]).map(normalizeProfile),
    prices: ((pr.data ?? []) as PriceRow[]).map((r) => ({
      ...r,
      price: Number(r.price),
      units_per_purchase: Number(r.units_per_purchase),
    })),
    settings: { ...DEFAULT_QUOTE_SETTINGS, ...((st.data?.value as Partial<QuoteSettings>) ?? {}) },
  };
}
export type Catalog = Awaited<ReturnType<typeof loadCatalog>>;

export function normalizeProfile(p: Profile): Profile {
  return {
    ...p,
    area_factor: Number(p.area_factor) || 1,
    labor_per_m2: Number(p.labor_per_m2) || 0,
    labor_per_piece: Number(p.labor_per_piece) || 0,
    lines: Array.isArray(p.lines) ? p.lines : [],
  };
}

/** The newest price row per material + supplier (rows must be newest first). */
export function latestPrices(rows: PriceRow[]) {
  const seen = new Map<string, PriceRow>();
  for (const r of rows) {
    const k = `${r.material_id}:${r.supplier_id}`;
    if (!seen.has(k)) seen.set(k, r);
  }
  return [...seen.values()];
}

export const perUnit = (r: Pick<PriceRow, 'price' | 'units_per_purchase'>) =>
  r.units_per_purchase > 0 ? r.price / r.units_per_purchase : 0;

export function takeSnapshot(c: Catalog): Snapshot {
  const supplierName = new Map(c.suppliers.map((s) => [s.id, s]));
  const prices: Snapshot['prices'] = {};
  for (const r of latestPrices(c.prices)) {
    const sup = supplierName.get(r.supplier_id);
    if (!sup?.active) continue;
    (prices[r.material_id] ??= []).push({
      supplierId: r.supplier_id,
      supplierName: sup.name,
      perUnit: perUnit(r),
      date: r.effective_date,
    });
  }
  for (const list of Object.values(prices)) list.sort((a, b) => a.perUnit - b.perUnit);
  return {
    pricedAt: new Date().toISOString(),
    materials: Object.fromEntries(c.materials.map((m) => [m.id, { name: m.name, unit: m.unit, kind: m.kind }])),
    profiles: Object.fromEntries(c.profiles.filter((p) => p.active).map((p) => [p.id, p])),
    prices,
  };
}

// ---------------------------------------------------------------- quote data

export type LengthUnit = 'mm' | 'cm' | 'm' | 'in' | 'ft';
export const LENGTH_UNITS: LengthUnit[] = ['mm', 'cm', 'm', 'in', 'ft'];
export const TO_M: Record<LengthUnit, number> = { mm: 0.001, cm: 0.01, m: 1, in: 0.0254, ft: 0.3048 };

/** An extra material or cost added to one item by hand. */
export type ExtraLine = {
  id: string;
  /** A catalog material (priced from its supplier), or null for a typed-in cost. */
  materialId: string | null;
  label: string;
  qty: number;
  /** Only used when materialId is null. */
  unitCost: number;
};

export type QuoteItem = {
  id: string;
  description: string;
  profileId: string | null;
  unit: LengthUnit;
  length: number;
  width: number;
  /** Always in mm. */
  thickness: number;
  qty: number;
  /** Surface area of ONE piece in m², when L × W doesn't describe it (artworks). */
  surfaceOverride: number | null;
  extras: ExtraLine[];
  laborExtra: number;
};

export type OtherCost = { id: string; label: string; amount: number };

export type QuoteData = {
  items: QuoteItem[];
  others: OtherCost[];
  /** materialId → chosen supplierId. Missing = cheapest. */
  suppliers: Record<string, string>;
  /** Hulma's markup, % of cost. */
  markupPct: number;
  /** Masaya's markup (owner's share), % of cost. Quotes made before it existed have none. */
  ownerMarkupPct?: number;
  vatMode: VatMode;
  vatPct: number;
  validDays: number;
  terms: string;
  notes: string;
  snapshot: Snapshot | null;
};

export const uid = () => Math.random().toString(36).slice(2, 10);

export const newItem = (): QuoteItem => ({
  id: uid(),
  description: '',
  profileId: null,
  unit: 'mm',
  length: 0,
  width: 0,
  thickness: 0,
  qty: 1,
  surfaceOverride: null,
  extras: [],
  laborExtra: 0,
});

export const newQuoteData = (s: QuoteSettings, snapshot: Snapshot): QuoteData => ({
  items: [newItem()],
  others: [],
  suppliers: {},
  markupPct: s.markupPct,
  ownerMarkupPct: s.ownerMarkupPct,
  // No VAT on new quotes (sole proprietorship). VAT support stays for any old quote.
  vatMode: 'none',
  vatPct: s.vatPct,
  validDays: s.validDays,
  terms: s.terms,
  notes: '',
  snapshot,
});

// ---------------------------------------------------------------- the formulas

export type Warning = { level: 'error' | 'warn'; text: string };

export type MaterialUse = {
  materialId: string;
  name: string;
  unit: string;
  qty: number;
  supplierId: string | null;
  supplierName: string | null;
  perUnit: number;
  cost: number;
  priced: boolean;
  priceDate: string | null;
};

export type ItemResult = {
  item: QuoteItem;
  profile: Profile | null;
  areaM2: number;
  volumeM3: number;
  glassKg: number;
  uses: { materialId: string | null; label: string; qty: number; unit: string; cost: number; how: string }[];
  materialCost: number;
  laborCost: number;
  totalCost: number;
};

export type QuoteResult = {
  items: ItemResult[];
  materials: MaterialUse[];
  materialCost: number;
  laborCost: number;
  otherCost: number;
  totalCost: number;
  /** Both markups together, in pesos. */
  markup: number;
  /** Hulma's part of the markup. */
  hulmaMarkup: number;
  /** Masaya's part of the markup (owner's share). */
  ownerMarkup: number;
  /** Sum of the client lines (each rounded to the peso). */
  selling: number;
  vat: number;
  grandTotal: number;
  /** markup ÷ selling price before VAT, as a percent. */
  marginPct: number;
  clientLines: { label: string; qty: number; unitPrice: number; amount: number }[];
  warnings: Warning[];
};

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : Number(v) || 0);

export function pickSupplier(snapshot: Snapshot, materialId: string, chosen?: string) {
  const list = snapshot.prices[materialId] ?? [];
  return list.find((p) => p.supplierId === chosen) ?? list[0] ?? null;
}

export function calculate(d: QuoteData, staleDays: number): QuoteResult {
  const snap = d.snapshot ?? { pricedAt: new Date().toISOString(), materials: {}, profiles: {}, prices: {} };
  const warnings: Warning[] = [];
  const warned = new Set<string>();
  const warnOnce = (key: string, w: Warning) => {
    if (warned.has(key)) return;
    warned.add(key);
    warnings.push(w);
  };

  const unitPrice = (materialId: string) => {
    const p = pickSupplier(snap, materialId, d.suppliers[materialId]);
    const name = snap.materials[materialId]?.name ?? 'A material';
    if (!p) {
      warnOnce(`np:${materialId}`, { level: 'error', text: `${name} has no supplier price, so it is counted as ₱0.` });
      return 0;
    }
    const age = (Date.parse(snap.pricedAt) - Date.parse(p.date)) / 86_400_000;
    if (staleDays > 0 && age > staleDays) {
      warnOnce(`old:${materialId}:${p.supplierId}`, {
        level: 'warn',
        text: `${name} from ${p.supplierName} was last priced ${Math.floor(age)} days ago.`,
      });
    }
    return p.perUnit;
  };

  const totals = new Map<string, number>();
  const items: ItemResult[] = d.items.map((item, idx) => {
    const label = item.description || `Item ${idx + 1}`;
    const f = TO_M[item.unit] ?? 1;
    const L = num(item.length) * f;
    const W = num(item.width) * f;
    const T = num(item.thickness) / 1000;
    const Q = Math.max(0, num(item.qty));
    const profile = item.profileId ? snap.profiles[item.profileId] ?? null : null;
    if (item.profileId && !profile) {
      warnOnce(`pf:${item.id}`, { level: 'error', text: `${label}: its build profile was removed. Pick another one.` });
    }
    const override = num(item.surfaceOverride);
    const perPiece = override > 0 ? override : L * W * (profile?.area_factor ?? 1);
    const areaM2 = perPiece * Q;
    const volumeM3 = L * W * T * Q;
    if (profile && areaM2 === 0) {
      warnOnce(`dim:${item.id}`, { level: 'warn', text: `${label}: enter the length, width and quantity.` });
    }

    const uses: ItemResult['uses'] = [];
    let glassKg = 0;
    const lines = profile?.lines ?? [];
    // Glass first, so "ratio to glass" lines can use its weight.
    const ordered = [...lines.filter((l) => l.method === 'layers'), ...lines.filter((l) => l.method !== 'layers')];
    for (const line of ordered) {
      const mat = snap.materials[line.material_id];
      const name = mat?.name ?? 'Removed material';
      let base = 0;
      let how = '';
      const rate = num(line.rate);
      switch (line.method) {
        case 'layers': {
          const layers = num(line.layers);
          const gsm = num(line.gsm);
          base = (areaM2 * layers * gsm) / 1000;
          glassKg += base;
          how = `${fmtQty(areaM2)} m² × ${layers} layer${layers === 1 ? '' : 's'} × ${gsm} gsm`;
          if (!layers || !gsm) warnOnce(`r:${profile!.id}:${line.material_id}`, { level: 'warn', text: `${profile!.name}: ${name} has no layers or gsm set.` });
          break;
        }
        case 'per_m2':
          base = areaM2 * rate;
          how = `${fmtQty(areaM2)} m² × ${rate}`;
          break;
        case 'glass_ratio':
          base = glassKg * rate;
          how = `${fmtQty(glassKg)} kg glass × ${rate}`;
          break;
        case 'per_m3':
          base = volumeM3 * rate;
          how = `${fmtQty(volumeM3, 4)} m³ × ${rate}`;
          break;
        case 'per_piece':
          base = Q * rate;
          how = `${Q} pc × ${rate}`;
          break;
        case 'fixed':
          base = rate;
          how = 'fixed';
          break;
      }
      if (line.method !== 'layers' && !rate) {
        warnOnce(`r:${profile!.id}:${line.material_id}`, { level: 'warn', text: `${profile!.name}: ${name} has no consumption rate yet.` });
      }
      const waste = num(line.waste_pct);
      const qty = base * (1 + waste / 100);
      if (waste) how += ` + ${waste}% waste`;
      const cost = qty * unitPrice(line.material_id);
      totals.set(line.material_id, (totals.get(line.material_id) ?? 0) + qty);
      uses.push({ materialId: line.material_id, label: name, qty, unit: mat?.unit ?? '', cost, how });
    }

    for (const x of item.extras) {
      const qty = num(x.qty);
      if (x.materialId) {
        const mat = snap.materials[x.materialId];
        const cost = qty * unitPrice(x.materialId);
        totals.set(x.materialId, (totals.get(x.materialId) ?? 0) + qty);
        uses.push({ materialId: x.materialId, label: mat?.name ?? 'Removed material', qty, unit: mat?.unit ?? '', cost, how: 'added by hand' });
      } else {
        uses.push({ materialId: null, label: x.label || 'Extra', qty, unit: '', cost: qty * num(x.unitCost), how: 'added by hand' });
      }
    }

    const materialCost = uses.reduce((a, u) => a + u.cost, 0);
    const laborCost =
      areaM2 * (profile?.labor_per_m2 ?? 0) + Q * (profile?.labor_per_piece ?? 0) + num(item.laborExtra);
    if (Q > 0 && materialCost + laborCost === 0) {
      warnOnce(`zero:${item.id}`, { level: 'warn', text: `${label} costs ₱0. Pick a build profile or add materials.` });
    }
    return { item, profile, areaM2, volumeM3, glassKg, uses, materialCost, laborCost, totalCost: materialCost + laborCost };
  });

  const materials: MaterialUse[] = [...totals.entries()].map(([materialId, qty]) => {
    const m = snap.materials[materialId];
    const p = pickSupplier(snap, materialId, d.suppliers[materialId]);
    return {
      materialId,
      name: m?.name ?? 'Removed material',
      unit: m?.unit ?? '',
      qty,
      supplierId: p?.supplierId ?? null,
      supplierName: p?.supplierName ?? null,
      perUnit: p?.perUnit ?? 0,
      cost: qty * (p?.perUnit ?? 0),
      priced: !!p,
      priceDate: p?.date ?? null,
    };
  });

  const materialCost = items.reduce((a, i) => a + i.materialCost, 0);
  const laborCost = items.reduce((a, i) => a + i.laborCost, 0);
  const otherCost = d.others.reduce((a, o) => a + num(o.amount), 0);
  const totalCost = materialCost + laborCost + otherCost;
  // Both markups are a % of cost, added together (30% + 10% = 40% on cost).
  const hulmaPct = num(d.markupPct);
  const ownerPct = num(d.ownerMarkupPct);
  const m = (hulmaPct + ownerPct) / 100;
  const v = num(d.vatPct) / 100;
  // When prices include VAT, VAT goes on top of the marked-up price, so the markup stays as set.
  const factor = (1 + m) * (d.vatMode === 'included' ? 1 + v : 1);

  // What the client sees: every line marked up by the same percent, rounded to the peso.
  const clientLines = [
    ...items.map((r, i) => {
      const qty = Math.max(1, num(r.item.qty));
      const unitPrice = Math.round((r.totalCost * factor) / qty);
      return { label: r.item.description || `Item ${i + 1}`, qty, unitPrice, amount: unitPrice * qty };
    }),
    ...d.others
      .filter((o) => num(o.amount) !== 0)
      .map((o) => {
        const amount = Math.round(num(o.amount) * factor);
        return { label: o.label || 'Other', qty: 1, unitPrice: amount, amount };
      }),
  ];
  const selling = clientLines.reduce((a, l) => a + l.amount, 0);
  const vat =
    d.vatMode === 'add' ? Math.round(selling * v) : d.vatMode === 'included' ? Math.round((selling * v) / (1 + v)) : 0;
  const grandTotal = d.vatMode === 'add' ? selling + vat : selling;
  const net = d.vatMode === 'included' ? selling - vat : selling;
  const markup = net - totalCost;
  // Split by the two percents; peso rounding lands in Hulma's part.
  const ownerMarkup = hulmaPct + ownerPct > 0 ? Math.round((markup * ownerPct) / (hulmaPct + ownerPct) * 100) / 100 : 0;
  const hulmaMarkup = markup - ownerMarkup;

  return {
    items,
    materials,
    materialCost,
    laborCost,
    otherCost,
    totalCost,
    markup,
    hulmaMarkup,
    ownerMarkup,
    selling,
    vat,
    grandTotal,
    marginPct: net > 0 ? (markup / net) * 100 : 0,
    clientLines,
    warnings,
  };
}

// ---------------------------------------------------------------- formatting

export const peso = (n: number, decimals = 2) =>
  `₱${(Number.isFinite(n) ? n : 0).toLocaleString('en-PH', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;

export const fmtQty = (n: number, max = 2) =>
  (Number.isFinite(n) ? n : 0).toLocaleString('en-PH', { maximumFractionDigits: max });

export const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso.length === 10 ? `${iso}T00:00:00` : iso).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : '';

export const STATUSES = [
  { value: 'draft', label: 'Draft', tone: 'bg-gray-100 text-gray-600' },
  { value: 'sent', label: 'Sent', tone: 'bg-sky-50 text-sky-700' },
  { value: 'approved', label: 'Approved', tone: 'bg-emerald-50 text-emerald-700' },
  { value: 'declined', label: 'Declined', tone: 'bg-red-50 text-red-600' },
] as const;
export type QuoteStatus = (typeof STATUSES)[number]['value'];

export type QuoteRow = {
  id: string;
  number: string;
  revision: number;
  parent_id: string | null;
  status: QuoteStatus;
  client_name: string | null;
  client_company: string | null;
  client_email: string | null;
  client_phone: string | null;
  project_name: string | null;
  category: string | null;
  data: QuoteData;
  total_cost: number;
  selling_price: number;
  grand_total: number;
  created_at: string;
  updated_at: string;
};

export const quoteLabel = (q: Pick<QuoteRow, 'number' | 'revision'>) =>
  q.revision > 1 ? `${q.number} rev ${q.revision}` : q.number;
