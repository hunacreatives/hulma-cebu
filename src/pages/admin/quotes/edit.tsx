import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminPath, supabase } from './db';
import AdminLayout from '../AdminLayout';
import { Btn, Field, Select, TextArea, TextInput, card } from '../ui';
import Icon from '../../../components/Icon';
import { ErrorNote, Loading, NumInput } from '../costing/shared';
import {
  LENGTH_UNITS,
  PROFILE_CATEGORIES,
  STATUSES,
  calculate,
  fmtDate,
  fmtQty,
  loadCatalog,
  newItem,
  newQuoteData,
  peso,
  quoteLabel,
  takeSnapshot,
  uid,
  type Catalog,
  type ExtraLine,
  type QuoteData,
  type QuoteItem,
  type QuoteRow,
  type QuoteStatus,
} from './model';

type Meta = Pick<
  QuoteRow,
  'number' | 'revision' | 'parent_id' | 'status' | 'client_name' | 'client_company' | 'client_email' | 'client_phone' | 'project_name'
> & { id?: string; created_at?: string };

const toMeta = (q: QuoteRow): Meta => ({
  id: q.id,
  number: q.number,
  revision: q.revision,
  parent_id: q.parent_id,
  status: q.status,
  client_name: q.client_name,
  client_company: q.client_company,
  client_email: q.client_email,
  client_phone: q.client_phone,
  project_name: q.project_name,
  created_at: q.created_at,
});

const blankMeta = (): Meta => ({
  number: '',
  revision: 1,
  parent_id: null,
  status: 'draft',
  client_name: '',
  client_company: '',
  client_email: '',
  client_phone: '',
  project_name: '',
});

export default function QuoteEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [data, setData] = useState<QuoteData | null>(null);
  const [savedJson, setSavedJson] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    (async () => {
      try {
        const c = await loadCatalog();
        setCatalog(c);
        if (isNew) {
          const m = blankMeta();
          const d = newQuoteData(c.settings, takeSnapshot(c));
          setMeta(m);
          setData(d);
          setSavedJson('');
          return;
        }
        const { data: row, error } = await supabase.from('quotes').select('*').eq('id', id).maybeSingle();
        if (error) throw new Error(error.message);
        if (!row) throw new Error('This quote was not found. It may have been deleted.');
        const q = row as QuoteRow;
        const d = q.data;
        const m = toMeta(q);
        const fixed: QuoteData = {
          ...newQuoteData(c.settings, takeSnapshot(c)),
          ...d,
          // Keep what the quote was made with; a quote from before Masaya's markup existed has none.
          ownerMarkupPct: d.ownerMarkupPct ?? 0,
          vatMode: d.vatMode ?? 'none',
          snapshot: d.snapshot ?? takeSnapshot(c),
        };
        setMeta(m);
        setData(fixed);
        setSavedJson(JSON.stringify([m, fixed]));
      } catch (e) {
        setError((e as Error).message);
      }
    })();
  }, [id, isNew]);

  const result = useMemo(() => (data ? calculate(data, catalog?.settings.staleDays ?? 90) : null), [data, catalog]);
  const dirty = !!meta && !!data && JSON.stringify([meta, data]) !== savedJson;
  const locked = !!meta && meta.status !== 'draft';

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (error && !data) {
    return (
      <AdminLayout title="Quote" back={adminPath('/quotes')}>
        <ErrorNote error={error} />
      </AdminLayout>
    );
  }
  if (!meta || !data || !result || !catalog) {
    return (
      <AdminLayout title="Quote" back={adminPath('/quotes')}>
        <Loading />
      </AdminLayout>
    );
  }

  const snap = data.snapshot!;
  const profiles = Object.values(snap.profiles);
  const materials = Object.entries(snap.materials).sort((a, b) => a[1].name.localeCompare(b[1].name));
  const set = (patch: Partial<QuoteData>) => setData({ ...data, ...patch });
  const setItem = (i: number, patch: Partial<QuoteItem>) =>
    set({ items: data.items.map((it, k) => (k === i ? { ...it, ...patch } : it)) });
  const setExtra = (i: number, j: number, patch: Partial<ExtraLine>) =>
    setItem(i, { extras: data.items[i].extras.map((x, k) => (k === j ? { ...x, ...patch } : x)) });

  /** The columns to write. Leaves out id, number and created_at. */
  const rowFields = () => {
    const first = data.items.find((it) => it.profileId && snap.profiles[it.profileId]);
    return {
      revision: meta.revision,
      parent_id: meta.parent_id,
      status: meta.status,
      client_name: meta.client_name?.trim() || null,
      client_company: meta.client_company?.trim() || null,
      client_email: meta.client_email?.trim() || null,
      client_phone: meta.client_phone?.trim() || null,
      project_name: meta.project_name?.trim() || null,
      category: first ? snap.profiles[first.profileId!].category : 'custom',
      data,
      total_cost: round2(result.totalCost),
      selling_price: result.selling,
      grand_total: result.grandTotal,
    };
  };

  const save = async (nextStatus?: QuoteStatus) => {
    setSaving(true);
    setError(null);
    const rowId = meta.id;
    const row = { ...rowFields(), ...(nextStatus ? { status: nextStatus } : {}) };
    const res = rowId
      ? await supabase.from('quotes').update(row).eq('id', rowId).select().single()
      : await supabase.from('quotes').insert(row).select().single();
    setSaving(false);
    if (res.error) return setError(res.error.message);
    const m = toMeta(res.data as QuoteRow);
    setMeta(m);
    setSavedJson(JSON.stringify([m, data]));
    if (!rowId) navigate(adminPath(`/quotes/${m.id}`), { replace: true });
  };

  const makeRevision = async () => {
    if (!meta.id) return;
    setSaving(true);
    const { data: top } = await supabase
      .from('quotes')
      .select('revision')
      .eq('number', meta.number)
      .order('revision', { ascending: false })
      .limit(1)
      .maybeSingle();
    const res = await supabase
      .from('quotes')
      .insert({ ...rowFields(), number: meta.number, status: 'draft', revision: (top?.revision ?? meta.revision) + 1, parent_id: meta.id })
      .select()
      .single();
    setSaving(false);
    if (res.error) return setError(res.error.message);
    navigate(adminPath(`/quotes/${(res.data as QuoteRow).id}`));
  };

  const remove = async () => {
    if (!meta.id || !confirm(`Delete ${quoteLabel(meta)}? This can’t be undone.`)) return;
    const { error } = await supabase.from('quotes').delete().eq('id', meta.id);
    if (error) return setError(error.message);
    navigate(adminPath('/quotes'), { replace: true });
  };

  const refreshPrices = async () => {
    try {
      const c = await loadCatalog();
      setCatalog(c);
      set({ snapshot: takeSnapshot(c) });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const errors = result.warnings.filter((w) => w.level === 'error');
  const title = meta.project_name?.trim() || (isNew ? 'New quote' : 'Untitled project');
  const subtitle = isNew
    ? 'Enter the sizes and pick a build profile. Costs are worked out as you type.'
    : [quoteLabel(meta), [meta.client_name, meta.client_company].filter(Boolean).join(', '), meta.created_at ? fmtDate(meta.created_at) : '']
        .filter(Boolean)
        .join(' · ');

  return (
    <AdminLayout
      title={title}
      subtitle={subtitle}
      back={adminPath('/quotes')}
      actions={
        <>
          {meta.id && !dirty && (
            <Link to={adminPath(`/quotes/${meta.id}/print`)} target="_blank">
              <Btn variant="outline" title="Open the client quotation to print or save as PDF">
                <Icon name="external-link" className="text-base" />
                <span className="hidden sm:inline">Quotation PDF</span>
              </Btn>
            </Link>
          )}
          <Btn onClick={() => save()} disabled={saving || (!dirty && !!meta.id)}>
            {saving ? 'Saving…' : dirty || !meta.id ? 'Save' : 'Saved'}
          </Btn>
        </>
      }
    >
      <ErrorNote error={error} />
      {locked && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-[13px] text-sky-800">
          <span className="flex-1">
            This quote is marked <b>{STATUSES.find((s) => s.value === meta.status)?.label.toLowerCase()}</b>, so it’s locked. Make a revision to
            change it; this one stays as it was.
          </span>
          <Btn variant="outline" onClick={makeRevision} disabled={saving}>
            Make a revision
          </Btn>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <fieldset disabled={locked} className="min-w-0 space-y-5">
          {/* ---------------------------------------------------- client */}
          <section className={`${card} p-6`}>
            <h2 className="mb-3 text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">Client and project</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Project name">
                <TextInput value={meta.project_name ?? ''} onChange={(e) => setMeta({ ...meta, project_name: e.target.value })} placeholder="Lobby wall panels" />
              </Field>
              <Field label="Client name">
                <TextInput value={meta.client_name ?? ''} onChange={(e) => setMeta({ ...meta, client_name: e.target.value })} />
              </Field>
              <Field label="Company">
                <TextInput value={meta.client_company ?? ''} onChange={(e) => setMeta({ ...meta, client_company: e.target.value })} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Email">
                  <TextInput type="email" value={meta.client_email ?? ''} onChange={(e) => setMeta({ ...meta, client_email: e.target.value })} />
                </Field>
                <Field label="Phone">
                  <TextInput value={meta.client_phone ?? ''} onChange={(e) => setMeta({ ...meta, client_phone: e.target.value })} />
                </Field>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------- items */}
          {data.items.map((it, i) => {
            const r = result.items[i];
            const profile = it.profileId ? snap.profiles[it.profileId] : null;
            const showSurface = it.surfaceOverride !== null || profile?.category === 'artwork' || profile?.category === 'custom';
            return (
              <section key={it.id} className={`${card} p-6`}>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">Item {i + 1}</h2>
                  {data.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => set({ items: data.items.filter((_, k) => k !== i) })}
                      className="text-[12px] text-gray-400 hover:text-red-500"
                    >
                      Remove item
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Description" hint="Shown on the client’s quotation.">
                    <TextInput value={it.description} onChange={(e) => setItem(i, { description: e.target.value })} placeholder="Fiberglass wall panel, rock finish" />
                  </Field>
                  <Field label="Build profile">
                    <Select value={it.profileId ?? ''} onChange={(e) => setItem(i, { profileId: e.target.value || null })}>
                      <option value="">None, add materials by hand</option>
                      {PROFILE_CATEGORIES.map((c) => {
                        const list = profiles.filter((p) => p.category === c.value);
                        return list.length ? (
                          <optgroup key={c.value} label={c.label}>
                            {list.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </optgroup>
                        ) : null;
                      })}
                      {it.profileId && !profile && <option value={it.profileId}>Removed profile</option>}
                    </Select>
                  </Field>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <Field label="Unit">
                    <Select value={it.unit} onChange={(e) => setItem(i, { unit: e.target.value as QuoteItem['unit'] })}>
                      {LENGTH_UNITS.map((u) => (
                        <option key={u}>{u}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={`Length (${it.unit})`}>
                    <NumInput value={it.length} onChange={(v) => setItem(i, { length: v })} min={0} />
                  </Field>
                  <Field label={`Width (${it.unit})`}>
                    <NumInput value={it.width} onChange={(v) => setItem(i, { width: v })} min={0} />
                  </Field>
                  <Field label="Thickness (mm)">
                    <NumInput value={it.thickness} onChange={(v) => setItem(i, { thickness: v })} min={0} />
                  </Field>
                  <Field label="Quantity">
                    <NumInput value={it.qty} onChange={(v) => setItem(i, { qty: v })} min={0} />
                  </Field>
                </div>

                {showSurface ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Field label="Surface area of one piece (m²)" hint="For shapes where length × width isn’t the real surface. Leave at 0 to use length × width.">
                      <NumInput value={it.surfaceOverride ?? 0} onChange={(v) => setItem(i, { surfaceOverride: v || null })} min={0} />
                    </Field>
                  </div>
                ) : (
                  <button type="button" onClick={() => setItem(i, { surfaceOverride: 0 })} className="mt-2 text-[12px] text-gray-400 underline-offset-2 hover:text-gray-700 hover:underline">
                    Enter surface area instead
                  </button>
                )}

                <p className="mt-3 text-[13px] text-[#6e6e73]">
                  Surface {fmtQty(r.areaM2)} m² · volume {fmtQty(r.volumeM3, 4)} m³
                  {r.glassKg > 0 && <> · glass {fmtQty(r.glassKg)} kg</>}
                </p>

                {/* extras */}
                {it.extras.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-[12px] font-semibold text-gray-700">Added materials and costs</p>
                    {it.extras.map((x, j) => (
                      <div key={x.id} className="flex flex-wrap items-center gap-2">
                        <Select
                          value={x.materialId ?? ''}
                          onChange={(e) => setExtra(i, j, { materialId: e.target.value || null })}
                          className="min-w-[160px] flex-[2]"
                        >
                          <option value="">Other cost (type it in)</option>
                          {materials.map(([mid, m]) => (
                            <option key={mid} value={mid}>
                              {m.name} ({m.unit})
                            </option>
                          ))}
                        </Select>
                        {!x.materialId && (
                          <TextInput value={x.label} onChange={(e) => setExtra(i, j, { label: e.target.value })} placeholder="What it is" className="min-w-[120px] flex-[2]" />
                        )}
                        <NumInput value={x.qty} onChange={(v) => setExtra(i, j, { qty: v })} className="w-24 flex-1" aria-label="Quantity" title="Quantity" />
                        {!x.materialId && (
                          <NumInput value={x.unitCost} onChange={(v) => setExtra(i, j, { unitCost: v })} className="w-28 flex-1" aria-label="Cost each" placeholder="₱ each" title="₱ each" />
                        )}
                        <button
                          type="button"
                          onClick={() => setItem(i, { extras: it.extras.filter((_, k) => k !== j) })}
                          className="rounded-lg p-2 text-gray-300 hover:text-red-500"
                          title="Remove"
                        >
                          <Icon name="x" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-end gap-3">
                  <Btn variant="outline" type="button" onClick={() => setItem(i, { extras: [...it.extras, { id: uid(), materialId: null, label: '', qty: 1, unitCost: 0 }] })}>
                    <Icon name="plus" className="text-base" /> Add material or cost
                  </Btn>
                  <div className="w-40">
                    <Field label="Extra labor (₱)">
                      <NumInput value={it.laborExtra} onChange={(v) => setItem(i, { laborExtra: v })} min={0} />
                    </Field>
                  </div>
                </div>

                {/* breakdown */}
                {/* <details>, not a button, so it still opens when the quote is locked. */}
                <details
                  className="group mt-4 rounded-xl bg-gray-50 px-4 py-3"
                  open={!!open[it.id]}
                  onToggle={(e) => setOpen((o) => ({ ...o, [it.id]: (e.target as HTMLDetailsElement).open }))}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between text-[13px] [&::-webkit-details-marker]:hidden">
                    <span className="font-semibold text-gray-700">Item cost {peso(r.totalCost)}</span>
                    <span className="flex items-center gap-1 text-[12px] text-gray-400">
                      <span className="group-open:hidden">Show breakdown</span>
                      <span className="hidden group-open:inline">Hide breakdown</span>
                      <Icon name="chevron-down" className="transition-transform group-open:rotate-180" />
                    </span>
                  </summary>
                  {(
                    <table className="mt-3 w-full text-[12px]">
                      <tbody>
                        {r.uses.map((u, k) => (
                          <tr key={k} className="border-t border-gray-200/70 align-top">
                            <td className="py-1.5 pr-2 text-gray-700">
                              {u.label}
                              <span className="block text-[11px] text-gray-400">{u.how}</span>
                            </td>
                            <td className="whitespace-nowrap py-1.5 pr-2 text-right text-gray-500">
                              {fmtQty(u.qty)} {u.unit}
                            </td>
                            <td className="whitespace-nowrap py-1.5 text-right text-gray-700">{peso(u.cost)}</td>
                          </tr>
                        ))}
                        <tr className="border-t border-gray-200/70">
                          <td className="py-1.5 text-gray-700" colSpan={2}>
                            Labor
                            <span className="block text-[11px] text-gray-400">
                              {[
                                profile?.labor_per_m2 ? `${fmtQty(r.areaM2)} m² × ${peso(profile.labor_per_m2)}` : '',
                                profile?.labor_per_piece ? `${fmtQty(it.qty)} pc × ${peso(profile.labor_per_piece)}` : '',
                                it.laborExtra ? `${peso(it.laborExtra)} extra` : '',
                              ]
                                .filter(Boolean)
                                .join(' + ') || 'none set'}
                            </span>
                          </td>
                          <td className="py-1.5 text-right text-gray-700">{peso(r.laborCost)}</td>
                        </tr>
                      </tbody>
                    </table>
                  )}
                </details>
              </section>
            );
          })}

          <Btn variant="outline" type="button" onClick={() => set({ items: [...data.items, newItem()] })}>
            <Icon name="plus" className="text-base" /> Add another item
          </Btn>

          {/* ---------------------------------------------------- other expenses */}
          <section className={`${card} p-6`}>
            <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">Other project expenses</h2>
            <p className="mb-3 mt-0.5 text-[12px] text-gray-400">Delivery, installation, scaffolding, transport. Both markups are added to these too.</p>
            <div className="space-y-2">
              {data.others.map((o, k) => (
                <div key={o.id} className="flex gap-2">
                  <TextInput
                    value={o.label}
                    onChange={(e) => set({ others: data.others.map((x, n) => (n === k ? { ...x, label: e.target.value } : x)) })}
                    placeholder="Delivery and installation"
                    className="flex-[2]"
                  />
                  <NumInput
                    value={o.amount}
                    onChange={(v) => set({ others: data.others.map((x, n) => (n === k ? { ...x, amount: v } : x)) })}
                    className="flex-1"
                    aria-label="Cost (₱)"
                    placeholder="₱"
                  />
                  <button type="button" onClick={() => set({ others: data.others.filter((_, n) => n !== k) })} className="rounded-lg p-2 text-gray-300 hover:text-red-500" title="Remove">
                    <Icon name="x" />
                  </button>
                </div>
              ))}
            </div>
            <Btn variant="outline" type="button" className="mt-3" onClick={() => set({ others: [...data.others, { id: uid(), label: '', amount: 0 }] })}>
              <Icon name="plus" className="text-base" /> Add expense
            </Btn>
          </section>

          {/* ---------------------------------------------------- materials + suppliers */}
          {result.materials.length > 0 && (
            <section className={`${card} p-6`}>
              <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">Materials needed</h2>
              <p className="mb-3 mt-0.5 text-[12px] text-gray-400">The lowest price is picked for each material. Change the supplier if you’re buying elsewhere.</p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-[13px]">
                  <thead>
                    <tr className="text-left text-[11px] uppercase tracking-wider text-gray-400">
                      <th className="pb-2 font-semibold">Material</th>
                      <th className="pb-2 text-right font-semibold">Qty</th>
                      <th className="pb-2 pl-3 font-semibold">Supplier</th>
                      <th className="pb-2 text-right font-semibold">Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.materials.map((m) => {
                      const options = snap.prices[m.materialId] ?? [];
                      return (
                        <tr key={m.materialId} className="border-t border-gray-100">
                          <td className="py-2 pr-2 text-gray-800">{m.name}</td>
                          <td className="whitespace-nowrap py-2 text-right text-gray-600">
                            {fmtQty(m.qty)} {m.unit}
                          </td>
                          <td className="py-2 pl-3">
                            {options.length === 0 ? (
                              <span className="text-[12px] font-medium text-red-500">No price yet</span>
                            ) : (
                              <Select
                                value={m.supplierId ?? ''}
                                onChange={(e) => set({ suppliers: { ...data.suppliers, [m.materialId]: e.target.value } })}
                                className="!py-1.5 text-[12px]"
                              >
                                {options.map((p) => (
                                  <option key={p.supplierId} value={p.supplierId}>
                                    {p.supplierName} · {peso(p.perUnit)}/{m.unit}
                                  </option>
                                ))}
                              </Select>
                            )}
                          </td>
                          <td className="whitespace-nowrap py-2 text-right font-medium text-gray-800">{peso(m.cost)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ---------------------------------------------------- terms */}
          <section className={`${card} p-6`}>
            <h2 className="mb-3 text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">Quotation details</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Masaya markup (%)" hint="Owner’s share, % of cost">
                <NumInput value={data.ownerMarkupPct ?? 0} onChange={(v) => set({ ownerMarkupPct: v })} min={0} />
              </Field>
              <Field label="Hulma markup (%)" hint="% of cost">
                <NumInput value={data.markupPct} onChange={(v) => set({ markupPct: v })} min={0} />
              </Field>
              <Field label="Valid for (days)">
                <NumInput value={data.validDays} onChange={(v) => set({ validDays: v })} min={0} />
              </Field>
            </div>
            <div className="mt-3 space-y-3">
              <Field label="Terms" hint="One per line. Printed on the quotation.">
                <TextArea rows={4} value={data.terms} onChange={(e) => set({ terms: e.target.value })} />
              </Field>
              <Field label="Notes for the team" hint="Not printed.">
                <TextArea rows={2} value={data.notes} onChange={(e) => set({ notes: e.target.value })} />
              </Field>
            </div>
          </section>

          {meta.id && (
            <div className="flex justify-end">
              <Btn variant="danger" type="button" onClick={remove}>
                Delete quote
              </Btn>
            </div>
          )}
        </fieldset>

        {/* ------------------------------------------------------ summary */}
        <aside className="space-y-4 lg:sticky lg:top-0 lg:self-start">
          <div className={`${card} p-6`}>
            <div className="mb-4 flex items-center justify-between gap-2">
              <p className="text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">Summary</p>
              {meta.id ? (
                <Select
                  value={meta.status}
                  onChange={(e) => setMeta({ ...meta, status: e.target.value as QuoteStatus })}
                  className="!w-auto !py-1.5 text-[12px]"
                  aria-label="Status"
                >
                  {STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              ) : (
                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600">Not saved</span>
              )}
            </div>
            <Row label="Materials" value={result.materialCost} />
            <Row label="Labor" value={result.laborCost} />
            <Row label="Other expenses" value={result.otherCost} />
            <Row label="Total cost" value={result.totalCost} strong line />
            <Row label={`Masaya markup (${fmtQty(data.ownerMarkupPct ?? 0)}%)`} value={result.ownerMarkup} />
            <Row label={`Hulma markup (${fmtQty(data.markupPct)}%)`} value={result.hulmaMarkup} />
            <Row label={data.vatMode === 'included' ? 'Selling price (incl. VAT)' : 'Selling price'} value={result.selling} strong line />
            {data.vatMode === 'add' && <Row label={`VAT ${fmtQty(data.vatPct)}%`} value={result.vat} />}
            {data.vatMode === 'included' && <Row label={`of which VAT ${fmtQty(data.vatPct)}%`} value={result.vat} muted />}
            <div className="mt-4 rounded-2xl bg-[#3F443F] px-5 py-4 text-white">
              <p className="text-[13px] text-white/70">Quotation total</p>
              <p className="text-[32px] font-semibold leading-tight tracking-[-0.02em]">{peso(result.grandTotal, 0)}</p>
            </div>
            <p className="mt-3 text-[13px] text-[#6e6e73]">
              {fmtQty(data.markupPct + (data.ownerMarkupPct ?? 0))}% total markup on cost = <b className="text-gray-700">{result.marginPct.toFixed(1)}% margin</b> on the
              selling price{data.vatMode !== 'none' ? ' before VAT' : ''}.
            </p>
          </div>

          {result.warnings.length > 0 && (
            <div className={`${card} space-y-2 p-4`}>
              <p className="text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">Check before sending</p>
              {result.warnings.map((w, k) => (
                <p key={k} className={`flex gap-2 text-[12px] ${w.level === 'error' ? 'text-red-600' : 'text-amber-700'}`}>
                  <Icon name="alert" className="mt-0.5 flex-shrink-0" />
                  {w.text}
                </p>
              ))}
            </div>
          )}

          <div className={`${card} p-4 text-[13px] text-[#6e6e73]`}>
            <p>
              Priced with the prices and profiles of <b className="text-gray-700">{fmtDate(snap.pricedAt)}</b>. New supplier prices don’t change this quote
              until you update it.
            </p>
            {!locked && (
              <button type="button" onClick={refreshPrices} className="mt-2 font-semibold text-[#3F443F] underline-offset-2 hover:underline">
                Update to the latest prices
              </button>
            )}
          </div>

          {meta.id && !locked && errors.length === 0 && (
            <Btn variant="outline" className="w-full" onClick={() => save('sent')} disabled={saving}>
              Save and mark as sent
            </Btn>
          )}
          {meta.id && (
            <Btn variant="ghost" className="w-full" onClick={makeRevision} disabled={saving}>
              Make a revision
            </Btn>
          )}
        </aside>
      </div>
    </AdminLayout>
  );
}

function Row({ label, value, strong, line, muted }: { label: string; value: number; strong?: boolean; line?: boolean; muted?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between py-1 text-[13px] ${line ? 'mt-1 border-t border-gray-100 pt-2' : ''}`}>
      <span className={muted ? 'text-gray-400' : strong ? 'font-semibold text-gray-800' : 'text-gray-500'}>{label}</span>
      <span className={muted ? 'text-gray-400' : strong ? 'font-semibold text-gray-900' : 'text-gray-700'}>{peso(value)}</span>
    </div>
  );
}

const round2 = (n: number) => Math.round(n * 100) / 100;
