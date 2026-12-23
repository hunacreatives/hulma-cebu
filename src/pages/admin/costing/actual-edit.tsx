import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminPath, supabase } from '../quotes/db';
import AdminLayout from '../AdminLayout';
import { Btn, Field, Select, TextArea, TextInput, card } from '../ui';
import Icon from '../../../components/Icon';
import {
  LENGTH_UNITS,
  PROFILE_CATEGORIES,
  fmtDate,
  fmtQty,
  latestPrices,
  loadCatalog,
  peso,
  perUnit,
  quoteLabel,
  type Catalog,
  type LengthUnit,
  type PriceRow,
  type ProfileCategory,
} from '../quotes/model';
import { ErrorNote, Loading, NumInput, Segmented } from './shared';
import {
  BASES,
  basisShort,
  computeJob,
  fmtArea,
  fmtSize,
  jobToText,
  newJobData,
  newLabor,
  newMaterial,
  newPiece,
  normalizeJobData,
  type Basis,
  type JobData,
  type JobLabor,
  type JobMaterial,
  type JobPiece,
  type JobRow,
} from './actuals-model';

type Meta = Pick<JobRow, 'name' | 'client' | 'category' | 'basis' | 'finished_on' | 'quote_id' | 'description'> & { id?: string };
type QuoteRef = { id: string; number: string; revision: number; project_name: string | null; total_cost: number };

const today = () => new Date().toISOString().slice(0, 10);
const blankMeta = (): Meta => ({ name: '', client: '', category: 'panel', basis: 'sqm', finished_on: today(), quote_id: null, description: '' });
const H2 = 'text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]';
const UNITS = ['bag', 'kg', 'L', 'gal', 'pail', 'drum', 'roll', 'pc', 'm', 'can', 'bottle', 'box', 'set'];

export default function ActualEdit() {
  const { id = 'new' } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const [meta, setMeta] = useState<Meta | null>(null);
  const [data, setData] = useState<JobData | null>(null);
  const [savedJson, setSavedJson] = useState('');
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [quotes, setQuotes] = useState<QuoteRef[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [c, q] = await Promise.all([
          loadCatalog(),
          supabase.from('quotes').select('id,number,revision,project_name,total_cost').order('created_at', { ascending: false }),
        ]);
        setCatalog(c);
        setQuotes(((q.data ?? []) as QuoteRef[]).map((x) => ({ ...x, total_cost: Number(x.total_cost) })));
        let m: Meta;
        let d: JobData;
        if (isNew) {
          // Start from the labor rate used last time, so it isn't typed every time.
          const last = await supabase.from('quote_jobs').select('data').order('created_at', { ascending: false }).limit(1).maybeSingle();
          if (last.error) throw new Error(last.error.message);
          m = blankMeta();
          d = newJobData(normalizeJobData(last.data?.data as JobData).laborRate);
        } else {
          const res = await supabase.from('quote_jobs').select('*').eq('id', id).single();
          if (res.error) throw new Error(res.error.message);
          const j = res.data as JobRow;
          m = { id: j.id, name: j.name, client: j.client, category: j.category, basis: j.basis, finished_on: j.finished_on, quote_id: j.quote_id, description: j.description };
          d = normalizeJobData(j.data);
        }
        setMeta(m);
        setData(d);
        setSavedJson(JSON.stringify([m, d]));
      } catch (e) {
        setError((e as Error).message);
      }
    })();
  }, [id, isNew]);

  /** The cheapest current price of each catalog material, by lowercase name. */
  const byName = useMemo(() => {
    const map = new Map<string, { id: string; name: string; unit: string; price: PriceRow | null }>();
    if (!catalog) return map;
    const active = new Set(catalog.suppliers.filter((s) => s.active).map((s) => s.id));
    const best = new Map<string, PriceRow>();
    for (const r of latestPrices(catalog.prices)) {
      if (!active.has(r.supplier_id)) continue;
      const cur = best.get(r.material_id);
      if (!cur || perUnit(r) < perUnit(cur)) best.set(r.material_id, r);
    }
    for (const m of catalog.materials) map.set(m.name.trim().toLowerCase(), { id: m.id, name: m.name, unit: m.unit, price: best.get(m.id) ?? null });
    return map;
  }, [catalog]);

  const result = useMemo(() => (meta && data ? computeJob(meta.basis, data) : null), [meta, data]);
  const dirty = !!meta && !!data && JSON.stringify([meta, data]) !== savedJson;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const back = adminPath('/costing/actuals');
  if (error && !data) {
    return (
      <AdminLayout title="Project costs" back={back}>
        <ErrorNote error={error} />
      </AdminLayout>
    );
  }
  if (!meta || !data || !result) {
    return (
      <AdminLayout title="Project costs" back={back}>
        <Loading />
      </AdminLayout>
    );
  }

  const set = (patch: Partial<JobData>) => setData({ ...data, ...patch });
  const setPiece = (i: number, patch: Partial<JobPiece>) => set({ pieces: data.pieces.map((p, k) => (k === i ? { ...p, ...patch } : p)) });
  const setLabor = (i: number, patch: Partial<JobLabor>) => set({ labor: data.labor.map((l, k) => (k === i ? { ...l, ...patch } : l)) });
  const setMat = (i: number, patch: Partial<JobMaterial>) => set({ materials: data.materials.map((m, k) => (k === i ? { ...m, ...patch } : m)) });

  /** Typing a name from Materials & prices links it and fills in what is still blank. */
  const setMatName = (i: number, name: string) => {
    const cur = data.materials[i];
    const hit = byName.get(name.trim().toLowerCase());
    if (!hit) return setMat(i, { name, material_id: null });
    // In the material's own unit (kg, not a whole drum) at today's cheapest price:
    // what was used is rarely a whole pack. Switch to "bag" by hand when it was.
    const fresh = !cur.unit && !cur.cost;
    setMat(i, {
      name: hit.name,
      material_id: hit.id,
      ...(fresh ? { unit: hit.unit, size: 0, size_unit: '', cost: hit.price ? Math.round(perUnit(hit.price) * 100) / 100 : 0 } : {}),
    });
  };

  const save = async () => {
    if (!meta.name.trim()) return setError('Give the project a name.');
    setSaving(true);
    setError(null);
    const clean: JobData = {
      ...data,
      materials: data.materials.filter((m) => m.name.trim() || m.qty || m.cost),
      labor: data.labor.filter((l) => l.label.trim() || l.hours),
      pieces: data.pieces.filter((p) => p.description.trim() || p.length || p.width),
    };
    const row = {
      name: meta.name.trim(),
      client: meta.client?.trim() || null,
      category: meta.category,
      basis: meta.basis,
      finished_on: meta.finished_on || null,
      quote_id: meta.quote_id || null,
      description: meta.description?.trim() || null,
      data: clean,
      total_cost: Math.round(computeJob(meta.basis, clean).totalCost * 100) / 100,
    };
    const res = meta.id
      ? await supabase.from('quote_jobs').update(row).eq('id', meta.id).select().single()
      : await supabase.from('quote_jobs').insert(row).select().single();
    setSaving(false);
    if (res.error) return setError(res.error.message);
    const j = res.data as JobRow;
    const m: Meta = { id: j.id, name: j.name, client: j.client, category: j.category, basis: j.basis, finished_on: j.finished_on, quote_id: j.quote_id, description: j.description };
    const d = normalizeJobData(j.data);
    setMeta(m);
    setData(d);
    setSavedJson(JSON.stringify([m, d]));
    if (!meta.id) navigate(adminPath(`/costing/actuals/${j.id}`), { replace: true });
  };

  const remove = async () => {
    if (!meta.id || !confirm(`Delete ${meta.name || 'this project'}? It will no longer count towards the averages.`)) return;
    const { error } = await supabase.from('quote_jobs').delete().eq('id', meta.id);
    if (error) return setError(error.message);
    navigate(back, { replace: true });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(jobToText(meta, data));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy. Your browser blocked the clipboard.');
    }
  };

  const u = basisShort(meta.basis);
  const quote = quotes.find((q) => q.id === meta.quote_id);
  const diff = quote && quote.total_cost > 0 ? result.totalCost - quote.total_cost : null;
  const catalogNames = [...byName.values()].map((m) => m.name);

  return (
    <AdminLayout
      title={meta.name.trim() || (isNew ? 'Log a project' : 'Untitled project')}
      subtitle={isNew ? 'What a finished project actually used. Enter it from the receipts and the time records.' : [meta.client, fmtDate(meta.finished_on)].filter(Boolean).join(' · ')}
      back={back}
      actions={
        <Btn onClick={save} disabled={saving || (!dirty && !!meta.id)}>
          {saving ? 'Saving…' : dirty || !meta.id ? 'Save' : 'Saved'}
        </Btn>
      }
    >
      <ErrorNote error={error} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          {/* ---------------------------------------------------- project */}
          <section className={`${card} p-6`}>
            <h2 className={`${H2} mb-3`}>Project</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Project name">
                <TextInput value={meta.name} onChange={(e) => setMeta({ ...meta, name: e.target.value })} placeholder="Lobby wall panels" autoFocus={isNew} />
              </Field>
              <Field label="Client">
                <TextInput value={meta.client ?? ''} onChange={(e) => setMeta({ ...meta, client: e.target.value })} />
              </Field>
              <Field label="Type" hint="Projects are averaged with others of the same type.">
                <Select value={meta.category} onChange={(e) => setMeta({ ...meta, category: e.target.value as ProfileCategory })}>
                  {PROFILE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Finished on">
                <TextInput type="date" value={meta.finished_on ?? ''} onChange={(e) => setMeta({ ...meta, finished_on: e.target.value })} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Quote it was built from" hint="Optional. Shows how the actual cost compares with the quoted cost.">
                  <Select value={meta.quote_id ?? ''} onChange={(e) => setMeta({ ...meta, quote_id: e.target.value || null })}>
                    <option value="">None</option>
                    {quotes.map((q) => (
                      <option key={q.id} value={q.id}>
                        {quoteLabel(q)} · {q.project_name || 'Untitled'}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Detailed description" hint="Finish, color, anything that made it easier or harder than usual.">
                  <TextArea rows={2} value={meta.description ?? ''} onChange={(e) => setMeta({ ...meta, description: e.target.value })} />
                </Field>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------- size */}
          <section className={`${card} p-6`}>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
              <h2 className={H2}>Size</h2>
              <Segmented<Basis> value={meta.basis} onChange={(v) => setMeta({ ...meta, basis: v })} options={BASES.map((b) => ({ value: b.value, label: b.label }))} />
            </div>
            <p className="mb-4 text-[13px] text-[#86868b]">
              {meta.basis === 'sqm'
                ? 'Measured by area: panels, walls, slabs. Costs are worked out per m².'
                : 'Measured by length: trims, mouldings, railings, coping. Costs are worked out per linear metre.'}
            </p>
            <div className="space-y-3">
              {data.pieces.map((p, i) => (
                <div key={p.id} className="grid grid-cols-6 gap-2 rounded-2xl bg-[#f5f5f7] p-3 sm:grid-cols-[72px_minmax(0,1fr)_92px_92px_76px_28px] sm:items-end sm:bg-transparent sm:p-0">
                  <Field label="Pcs">
                    <NumInput value={p.qty} onChange={(v) => setPiece(i, { qty: v })} min={0} />
                  </Field>
                  <div className="col-span-5 sm:col-span-1">
                    <Field label="What">
                      <TextInput value={p.description} onChange={(e) => setPiece(i, { description: e.target.value })} placeholder="Wall panel" />
                    </Field>
                  </div>
                  <div className={meta.basis === 'lnm' ? 'col-span-4 sm:col-span-2' : 'col-span-2 sm:col-span-1'}>
                    <Field label="Length">
                      <NumInput value={p.length} onChange={(v) => setPiece(i, { length: v })} min={0} />
                    </Field>
                  </div>
                  {meta.basis === 'sqm' && (
                    <div className="col-span-2 sm:col-span-1">
                      <Field label="Width">
                        <NumInput value={p.width} onChange={(v) => setPiece(i, { width: v })} min={0} />
                      </Field>
                    </div>
                  )}
                  <div className="col-span-2 sm:col-span-1">
                    <Field label="Unit">
                      <Select value={p.unit} onChange={(e) => setPiece(i, { unit: e.target.value as LengthUnit })}>
                        {LENGTH_UNITS.map((x) => (
                          <option key={x} value={x}>
                            {x}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                  <RemoveBtn onClick={() => set({ pieces: data.pieces.filter((_, k) => k !== i) })} />
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <Btn variant="outline" onClick={() => set({ pieces: [...data.pieces, { ...newPiece(), unit: data.pieces.at(-1)?.unit ?? 'ft' }] })}>
                <Icon name="plus" className="text-base" /> Add pieces
              </Btn>
              <p className="text-[15px] text-[#1d1d1f]">
                {fmtQty(result.pieces)} pcs · <b>{fmtSize(meta.basis, result)}</b>
                {meta.basis === 'lnm' && result.areaM2 > 0 && <span className="text-[#86868b]"> · {fmtArea(result.areaM2)}</span>}
              </p>
            </div>
          </section>

          {/* ---------------------------------------------------- materials */}
          <section className={`${card} p-6`}>
            <h2 className={H2}>Materials used</h2>
            <p className="mb-4 mt-1 text-[13px] text-[#86868b]">
              What actually went into the project, not just what was bought. Resin and fiberglass matter most, but list everything. Fill in the size (2.5 kg a bag) so
              usage can be compared across projects.
            </p>
            <datalist id="job-materials">
              {catalogNames.map((nm) => (
                <option key={nm} value={nm} />
              ))}
            </datalist>
            <div className="hidden grid-cols-[72px_96px_minmax(0,1fr)_132px_104px_96px_28px] gap-2 px-1 pb-1.5 text-[12px] font-medium text-[#86868b] sm:grid">
              <span>Qty</span>
              <span>Unit</span>
              <span>Material</span>
              <span>Size per unit</span>
              <span>Cost per unit</span>
              <span className="text-right">Total</span>
              <span />
            </div>
            <div className="space-y-2">
              {data.materials.map((m, i) => (
                <div
                  key={m.id}
                  className="grid grid-cols-6 items-center gap-2 rounded-2xl bg-[#f5f5f7] p-3 sm:grid-cols-[72px_96px_minmax(0,1fr)_132px_104px_96px_28px] sm:bg-transparent sm:p-0"
                >
                  <div className="order-first col-span-6 sm:order-none sm:col-span-1 sm:col-start-3 sm:row-start-1">
                    <TextInput list="job-materials" value={m.name} onChange={(e) => setMatName(i, e.target.value)} placeholder="Resin" aria-label="Material" />
                  </div>
                  <div className="col-span-2 sm:col-span-1 sm:col-start-1 sm:row-start-1">
                    <NumInput value={m.qty} onChange={(v) => setMat(i, { qty: v })} min={0} placeholder="Qty" aria-label="Qty" />
                  </div>
                  <div className="col-span-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                    <TextInput list="job-units" value={m.unit} onChange={(e) => setMat(i, { unit: e.target.value })} placeholder="bag" aria-label="Unit" />
                  </div>
                  <div className="col-span-2 flex gap-1 sm:col-span-1">
                    <NumInput value={m.size || null} onChange={(v) => setMat(i, { size: v })} min={0} placeholder="2.5" aria-label="Size per unit" />
                    <TextInput value={m.size_unit} onChange={(e) => setMat(i, { size_unit: e.target.value })} placeholder="kg" aria-label="Size unit" className="!w-14 !px-2" />
                  </div>
                  <div className="col-span-3 sm:col-span-1">
                    <NumInput value={m.cost || null} onChange={(v) => setMat(i, { cost: v })} min={0} placeholder="₱ each" aria-label="Cost per unit" />
                  </div>
                  <p className="col-span-2 text-right text-[15px] font-medium text-[#1d1d1f] sm:col-span-1">{peso((m.qty || 0) * (m.cost || 0), 0)}</p>
                  <RemoveBtn onClick={() => set({ materials: data.materials.filter((_, k) => k !== i) })} />
                </div>
              ))}
            </div>
            <datalist id="job-units">
              {UNITS.map((x) => (
                <option key={x} value={x} />
              ))}
            </datalist>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <Btn variant="outline" onClick={() => set({ materials: [...data.materials, newMaterial()] })}>
                <Icon name="plus" className="text-base" /> Add material
              </Btn>
              <p className="text-[15px] text-[#1d1d1f]">
                Materials total <b>{peso(result.materialCost)}</b>
              </p>
            </div>
          </section>

          {/* ---------------------------------------------------- labor */}
          <section className={`${card} p-6`}>
            <h2 className={H2}>Man-hours</h2>
            <p className="mb-4 mt-1 text-[13px] text-[#86868b]">
              How many people worked, and for how many hours each. One line per stage or per day, whichever is easier to keep track of.
            </p>
            <div className="space-y-2">
              {data.labor.map((l, i) => (
                <div key={l.id} className="grid grid-cols-6 items-end gap-2 rounded-2xl bg-[#f5f5f7] p-3 sm:grid-cols-[minmax(0,1fr)_92px_92px_110px_28px] sm:bg-transparent sm:p-0">
                  <div className="col-span-6 sm:col-span-1">
                    <Field label="Work">
                      <TextInput value={l.label} onChange={(e) => setLabor(i, { label: e.target.value })} placeholder="Molding and layup" />
                    </Field>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <Field label="People">
                      <NumInput value={l.people} onChange={(v) => setLabor(i, { people: v })} min={0} />
                    </Field>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <Field label="Hours each">
                      <NumInput value={l.hours} onChange={(v) => setLabor(i, { hours: v })} min={0} />
                    </Field>
                  </div>
                  <p className="col-span-1 pb-2.5 text-right text-[15px] text-[#1d1d1f] sm:col-span-1">
                    <b>{fmtQty((l.people || 0) * (l.hours || 0))}</b> <span className="text-[13px] text-[#86868b]">man-hrs</span>
                  </p>
                  <div className="pb-1.5">
                    <RemoveBtn onClick={() => set({ labor: data.labor.filter((_, k) => k !== i) })} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
              <Btn variant="outline" onClick={() => set({ labor: [...data.labor, newLabor()] })}>
                <Icon name="plus" className="text-base" /> Add work
              </Btn>
              <div className="w-48">
                <Field label="Labor cost per man-hour (₱)" hint="Optional. Leave at 0 to count hours only.">
                  <NumInput value={data.laborRate} onChange={(v) => set({ laborRate: v })} min={0} />
                </Field>
              </div>
            </div>
          </section>

          <section className={`${card} p-6`}>
            <Field label="Receipts and notes" hint="Where the receipts are filed, leftovers returned to stock, anything unusual.">
              <TextArea rows={3} value={data.notes} onChange={(e) => set({ notes: e.target.value })} />
            </Field>
          </section>

          {meta.id && (
            <div className="flex justify-end">
              <Btn variant="danger" type="button" onClick={remove}>
                Delete project
              </Btn>
            </div>
          )}
        </div>

        {/* ------------------------------------------------------ summary */}
        <aside className="space-y-4 lg:sticky lg:top-0 lg:self-start">
          <div className={`${card} p-6`}>
            <p className={`${H2} mb-3`}>Summary</p>
            <SumRow label="Materials" value={peso(result.materialCost)} />
            <SumRow label="Man-hours" value={fmtQty(result.manHours)} />
            {data.laborRate > 0 && <SumRow label={`Labor at ${peso(data.laborRate, 0)}/hr`} value={peso(result.laborCost)} />}
            <SumRow label="Total cost" value={peso(result.totalCost)} strong line />
            {result.size > 0 ? (
              <div className="mt-4 rounded-2xl bg-[#3F443F] px-5 py-4 text-white">
                <p className="text-[13px] text-white/70">
                  Per {u} · {fmtSize(meta.basis, result)}
                </p>
                <p className="text-[28px] font-semibold leading-tight tracking-[-0.02em]">
                  {peso(result.laborCost > 0 ? result.totalPer : result.materialPer, 0)}
                  <span className="text-[15px] font-normal text-white/70">/{u}</span>
                </p>
                <p className="mt-1 text-[13px] text-white/80">
                  {result.laborCost > 0 ? `${peso(result.materialPer, 0)} materials · ` : 'Materials only · '}
                  {fmtQty(result.manHoursPer)} man-hrs/{u}
                </p>
              </div>
            ) : (
              <p className="mt-4 rounded-2xl bg-[#f5f5f7] px-4 py-3 text-[13px] text-[#6e6e73]">Enter the size to see the cost per {u}.</p>
            )}
          </div>

          {result.size > 0 && result.usage.length > 0 && (
            <div className={`${card} p-6`}>
              <p className={`${H2} mb-1`}>Used per {u}</p>
              <p className="mb-3 text-[13px] text-[#86868b]">The numbers to check build profiles against.</p>
              {result.usage.map((x, k) => (
                <SumRow key={k} label={x.name} value={`${fmtQty(x.amount / result.size, 3)} ${x.unit}`} />
              ))}
            </div>
          )}

          {quote && (
            <div className={`${card} p-6`}>
              <p className={`${H2} mb-3`}>Against the quote</p>
              <SumRow label={`Quoted cost (${quoteLabel(quote)})`} value={peso(quote.total_cost)} />
              <SumRow label="Actual cost" value={peso(result.totalCost)} />
              {diff !== null && (
                <p className={`mt-2 text-[13px] ${diff > 0 ? 'text-[#d70015]' : 'text-[#1d7a3a]'}`}>
                  {diff > 0 ? 'Over' : 'Under'} the quoted cost by {peso(Math.abs(diff), 0)} ({fmtQty((Math.abs(diff) / quote.total_cost) * 100, 1)}%).
                  {data.laborRate <= 0 && result.manHours > 0 ? ' Labor isn’t counted here: no labor cost per man-hour is set.' : ''}
                </p>
              )}
            </div>
          )}

          <Btn variant="outline" className="w-full" onClick={copy}>
            <Icon name={copied ? 'check' : 'copy'} className="text-base" /> {copied ? 'Copied' : 'Copy as text'}
          </Btn>
          <p className="px-1 text-[12px] text-[#86868b]">Project name, description and the Qty | Unit | Materials | Cost | Total list, ready to paste in a message.</p>
        </aside>
      </div>
    </AdminLayout>
  );
}

function RemoveBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="col-span-1 flex h-9 w-7 items-center justify-center justify-self-end rounded-lg text-[#c7c7cc] hover:bg-red-50 hover:text-red-500"
      title="Remove"
      aria-label="Remove"
    >
      <Icon name="x" />
    </button>
  );
}

function SumRow({ label, value, strong, line }: { label: string; value: string; strong?: boolean; line?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 py-1 text-[14px] ${line ? 'mt-1 border-t border-black/[0.07] pt-2' : ''}`}>
      <span className={strong ? 'font-semibold text-[#1d1d1f]' : 'text-[#6e6e73]'}>{label}</span>
      <span className={`whitespace-nowrap ${strong ? 'font-semibold text-[#1d1d1f]' : 'text-[#1d1d1f]'}`}>{value}</span>
    </div>
  );
}
