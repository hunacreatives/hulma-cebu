// Actual costs: what finished projects really used (materials, quantities,
// man-hours), measured per m² or per linear metre. Averaged over several
// projects, these become the numbers new quotes are estimated from.
import { TO_M, fmtQty, peso, uid, type LengthUnit, type ProfileCategory } from '../quotes/model';

/** What a project is measured by: square metres of surface, or linear metres. */
export type Basis = 'sqm' | 'lnm';
export const BASES: { value: Basis; label: string; short: string }[] = [
  { value: 'sqm', label: 'Per m²', short: 'm²' },
  { value: 'lnm', label: 'Per linear metre', short: 'lnm' },
];
export const basisShort = (b: Basis) => (b === 'lnm' ? 'lnm' : 'm²');

/** One kind of piece made: "5 pcs, 3 ft × 8 ft, wall panel". */
export type JobPiece = {
  id: string;
  description: string;
  qty: number;
  length: number;
  width: number;
  unit: LengthUnit;
};

/** One material actually used: "1 bag of resin, 2.5 kg a bag, ₱180 a bag". */
export type JobMaterial = {
  id: string;
  /** Set when the name matches a material in Materials & prices. */
  material_id: string | null;
  name: string;
  qty: number;
  /** bag, kg, pail, roll… */
  unit: string;
  /** How much is in one unit (2.5 for a 2.5 kg bag). 0 when not given. */
  size: number;
  /** kg, L… what size is in. */
  size_unit: string;
  /** Cost of one unit. */
  cost: number;
};

/** Hours worked: "3 people × 8 hours, layup". */
export type JobLabor = { id: string; label: string; people: number; hours: number };

export type JobData = {
  pieces: JobPiece[];
  materials: JobMaterial[];
  labor: JobLabor[];
  /** ₱ per man-hour, to turn hours into cost. 0 = hours only. */
  laborRate: number;
  notes: string;
};

export type JobRow = {
  id: string;
  name: string;
  client: string | null;
  category: ProfileCategory;
  basis: Basis;
  finished_on: string | null;
  quote_id: string | null;
  description: string | null;
  data: JobData;
  total_cost: number;
  created_at: string;
  updated_at: string;
};

export const newPiece = (): JobPiece => ({ id: uid(), description: '', qty: 1, length: 0, width: 0, unit: 'ft' });
export const newMaterial = (): JobMaterial => ({ id: uid(), material_id: null, name: '', qty: 0, unit: '', size: 0, size_unit: '', cost: 0 });
export const newLabor = (): JobLabor => ({ id: uid(), label: '', people: 1, hours: 0 });
export const newJobData = (laborRate = 0): JobData => ({
  pieces: [newPiece()],
  materials: [newMaterial()],
  labor: [newLabor()],
  laborRate,
  notes: '',
});

const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : Number(v) || 0);

/** Fills in anything an older or hand-made record is missing. */
export function normalizeJobData(d: Partial<JobData> | null | undefined): JobData {
  return {
    pieces: Array.isArray(d?.pieces) ? d!.pieces : [],
    materials: Array.isArray(d?.materials) ? d!.materials : [],
    labor: Array.isArray(d?.labor) ? d!.labor : [],
    laborRate: n(d?.laborRate),
    notes: d?.notes ?? '',
  };
}

/** How much of one material went in, in the unit it is best compared in. */
export type Usage = { key: string; name: string; amount: number; unit: string; cost: number };

export type JobResult = {
  pieces: number;
  areaM2: number;
  lengthM: number;
  /** m² or linear metres, whichever the project is measured by. */
  size: number;
  materialCost: number;
  manHours: number;
  laborCost: number;
  totalCost: number;
  /** Per m² or per linear metre. 0 when there is no size yet. */
  materialPer: number;
  manHoursPer: number;
  totalPer: number;
  usage: Usage[];
};

/** "kg" when a bag's size is known, so bags of different sizes still add up. */
export function usageOf(m: JobMaterial): Usage | null {
  const qty = n(m.qty);
  if (!m.name.trim() || qty <= 0) return null;
  const sized = n(m.size) > 0 && m.size_unit.trim();
  const unit = (sized ? m.size_unit : m.unit).trim() || 'unit';
  return {
    key: m.material_id ? `${m.material_id}|${unit.toLowerCase()}` : `${m.name.trim().toLowerCase()}|${unit.toLowerCase()}`,
    name: m.name.trim(),
    amount: sized ? qty * n(m.size) : qty,
    unit,
    cost: qty * n(m.cost),
  };
}

export function computeJob(basis: Basis, d: JobData): JobResult {
  let pieces = 0;
  let areaM2 = 0;
  let lengthM = 0;
  for (const p of d.pieces) {
    const f = TO_M[p.unit] ?? 1;
    const q = n(p.qty);
    pieces += q;
    areaM2 += q * n(p.length) * f * n(p.width) * f;
    lengthM += q * n(p.length) * f;
  }
  const size = basis === 'lnm' ? lengthM : areaM2;
  const usage = d.materials.map(usageOf).filter((u): u is Usage => !!u);
  const materialCost = d.materials.reduce((s, m) => s + n(m.qty) * n(m.cost), 0);
  const manHours = d.labor.reduce((s, l) => s + n(l.people) * n(l.hours), 0);
  const laborCost = manHours * n(d.laborRate);
  const totalCost = materialCost + laborCost;
  const per = (v: number) => (size > 0 ? v / size : 0);
  return {
    pieces,
    areaM2,
    lengthM,
    size,
    materialCost,
    manHours,
    laborCost,
    totalCost,
    materialPer: per(materialCost),
    manHoursPer: per(manHours),
    totalPer: per(totalCost),
    usage,
  };
}

const M2_TO_SQFT = 10.7639;
export const fmtArea = (m2: number) => `${fmtQty(m2)} m² (${fmtQty(m2 * M2_TO_SQFT, 0)} sq ft)`;
export const fmtSize = (basis: Basis, r: Pick<JobResult, 'areaM2' | 'lengthM'>) =>
  basis === 'lnm' ? `${fmtQty(r.lengthM)} linear m` : fmtArea(r.areaM2);

/** "5 pcs 3ft × 8ft wall panel" */
export function pieceLine(p: JobPiece, basis: Basis) {
  const dims = basis === 'lnm' || !n(p.width) ? `${fmtQty(n(p.length))}${p.unit}` : `${fmtQty(n(p.length))}${p.unit} × ${fmtQty(n(p.width))}${p.unit}`;
  const q = n(p.qty);
  return [`${fmtQty(q)} ${q === 1 ? 'pc' : 'pcs'}`, dims, p.description.trim()].filter(Boolean).join(' ');
}

/** The project as plain text, in the layout used when reporting costs by message. */
export function jobToText(job: Pick<JobRow, 'name' | 'client' | 'description' | 'basis' | 'finished_on'>, d: JobData) {
  const r = computeJob(job.basis, d);
  const lines: string[] = [];
  lines.push(`Project name: ${job.name}${job.client ? ` (${job.client})` : ''}`);
  if (job.finished_on) lines.push(`Finished: ${job.finished_on}`);
  lines.push('Project Detailed Description:');
  for (const p of d.pieces) if (n(p.qty) > 0) lines.push(pieceLine(p, job.basis));
  if (job.description?.trim()) lines.push(job.description.trim());
  lines.push(`Total: ${fmtSize(job.basis, r)}`);
  lines.push('');
  lines.push('Materials Used:');
  lines.push('Qty | Unit | Materials | Cost | Total Cost');
  for (const m of d.materials) {
    if (!m.name.trim()) continue;
    const size = n(m.size) > 0 ? ` ${fmtQty(n(m.size))}${m.size_unit}/${m.unit || 'unit'}` : '';
    lines.push(`${fmtQty(n(m.qty))} | ${m.unit} | ${m.name.trim()}${size} | ${peso(n(m.cost))} | ${peso(n(m.qty) * n(m.cost))}`);
  }
  lines.push(`Materials total: ${peso(r.materialCost)}`);
  if (r.manHours > 0) {
    lines.push('');
    lines.push('Labor:');
    for (const l of d.labor) {
      if (n(l.people) * n(l.hours) <= 0) continue;
      lines.push(`${l.label.trim() || 'Work'}: ${fmtQty(n(l.people))} × ${fmtQty(n(l.hours))} hrs = ${fmtQty(n(l.people) * n(l.hours))} man-hours`);
    }
    lines.push(`Man-hours: ${fmtQty(r.manHours)}${r.laborCost > 0 ? ` (${peso(r.laborCost)})` : ''}`);
  }
  if (r.size > 0) {
    const u = basisShort(job.basis);
    lines.push('');
    lines.push(`Materials per ${u}: ${peso(r.materialPer)}`);
    if (r.manHours > 0) lines.push(`Man-hours per ${u}: ${fmtQty(r.manHoursPer)}`);
    if (r.laborCost > 0) lines.push(`Total cost per ${u}: ${peso(r.totalPer)}`);
  }
  return lines.join('\n');
}

// ---------------------------------------------------------------- estimates

/** How many finished projects of a kind before the averages are worth quoting from. */
export const PROJECTS_NEEDED = 5;

export type EstimateGroup = {
  category: ProfileCategory;
  basis: Basis;
  jobs: number;
  size: number;
  /** Totals ÷ total size: bigger projects count for more, as they should. */
  materialPer: number;
  manHoursPer: number;
  /** Only from projects with a labor rate. null when none had one. */
  totalPer: number | null;
  /** Lowest and highest materials cost per unit among the projects. */
  low: number;
  high: number;
  usage: { name: string; unit: string; per: number; jobs: number }[];
};

export function estimates(rows: Pick<JobRow, 'category' | 'basis' | 'data'>[]): EstimateGroup[] {
  const groups = new Map<string, { category: ProfileCategory; basis: Basis; results: JobResult[] }>();
  for (const j of rows) {
    const r = computeJob(j.basis, normalizeJobData(j.data));
    if (r.size <= 0) continue;
    const k = `${j.category}|${j.basis}`;
    if (!groups.has(k)) groups.set(k, { category: j.category, basis: j.basis, results: [] });
    groups.get(k)!.results.push(r);
  }
  const order = (c: ProfileCategory) => ['panel', 'slab', 'artwork', 'custom'].indexOf(c);
  const sorted = [...groups.values()].sort((a, b) => b.results.length - a.results.length || order(a.category) - order(b.category));
  return sorted.map(({ category, basis, results }) => {
    const size = results.reduce((s, r) => s + r.size, 0);
    const withRate = results.filter((r) => r.laborCost > 0);
    const rateSize = withRate.reduce((s, r) => s + r.size, 0);
    const use = new Map<string, { name: string; unit: string; amount: number; size: number; jobs: number }>();
    for (const r of results) {
      // One project can list the same material twice (two purchases): count it once.
      const seen = new Set<string>();
      for (const u of r.usage) {
        const cur = use.get(u.key) ?? { name: u.name, unit: u.unit, amount: 0, size: 0, jobs: 0 };
        cur.amount += u.amount;
        if (!seen.has(u.key)) {
          cur.size += r.size;
          cur.jobs += 1;
          seen.add(u.key);
        }
        use.set(u.key, cur);
      }
    }
    const pers = results.map((r) => r.materialPer);
    return {
      category,
      basis,
      jobs: results.length,
      size,
      materialPer: results.reduce((s, r) => s + r.materialCost, 0) / size,
      manHoursPer: results.reduce((s, r) => s + r.manHours, 0) / size,
      totalPer: rateSize > 0 ? withRate.reduce((s, r) => s + r.totalCost, 0) / rateSize : null,
      low: Math.min(...pers),
      high: Math.max(...pers),
      usage: [...use.values()]
        .map((u) => ({ name: u.name, unit: u.unit, per: u.amount / u.size, jobs: u.jobs }))
        .sort((a, b) => b.jobs - a.jobs || a.name.localeCompare(b.name)),
    };
  });
}
