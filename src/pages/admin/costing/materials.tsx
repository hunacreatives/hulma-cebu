import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../quotes/db';
import AdminLayout from '../AdminLayout';
import { Btn, Drawer, Field, FormSection, Select, TextArea, TextInput, Toggle } from '../ui';
import Icon from '../../../components/Icon';
import {
  DEFAULT_QUOTE_SETTINGS,
  MATERIAL_KINDS,
  MATERIAL_UNITS,
  fmtDate,
  latestPrices,
  peso,
  perUnit,
  type Material,
  type PriceRow,
  type Supplier,
} from '../quotes/model';
import { Empty, ErrorNote, Group, Loading, NumInput, Pill, Row } from './shared';

const today = () => new Date().toISOString().slice(0, 10);
const daysOld = (d: string) => Math.floor((Date.now() - Date.parse(`${d}T00:00:00`)) / 86_400_000);

type MatEdit = Omit<Material, 'id'> & { id?: string };
const blankMat = (): MatEdit => ({ name: '', kind: 'glass', unit: 'kg', notes: '', active: true });

type PriceDraft = { price: number; purchase_unit: string; units_per_purchase: number };

export default function MaterialsAdmin() {
  const [materials, setMaterials] = useState<Material[] | null>(null);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [prices, setPrices] = useState<PriceRow[]>([]);
  const [staleDays, setStaleDays] = useState(DEFAULT_QUOTE_SETTINGS.staleDays);
  const [error, setError] = useState<string | null>(null);
  const [edit, setEdit] = useState<MatEdit | null>(null);
  const [saving, setSaving] = useState(false);
  const [listFor, setListFor] = useState<string | null>(null);

  const load = async () => {
    const [m, s, p, st] = await Promise.all([
      supabase.from('quote_materials').select('*').order('kind').order('name'),
      supabase.from('quote_suppliers').select('*').order('name'),
      supabase.from('quote_prices').select('*').order('effective_date', { ascending: false }).order('created_at', { ascending: false }),
      supabase.from('quote_settings').select('value').eq('key', 'defaults').maybeSingle(),
    ]);
    const err = m.error ?? s.error ?? p.error;
    if (err) return setError(err.message);
    setMaterials(m.data as Material[]);
    setSuppliers(s.data as Supplier[]);
    setPrices((p.data as PriceRow[]).map((r) => ({ ...r, price: Number(r.price), units_per_purchase: Number(r.units_per_purchase) })));
    const sd = (st.data?.value as { staleDays?: number } | undefined)?.staleDays;
    if (typeof sd === 'number') setStaleDays(sd);
  };
  useEffect(() => {
    load();
  }, []);

  const supplierById = useMemo(() => new Map(suppliers.map((s) => [s.id, s])), [suppliers]);
  const current = useMemo(() => {
    const by = new Map<string, PriceRow[]>();
    for (const r of latestPrices(prices)) (by.get(r.material_id) ?? by.set(r.material_id, []).get(r.material_id)!).push(r);
    for (const l of by.values()) l.sort((a, b) => perUnit(a) - perUnit(b));
    return by;
  }, [prices]);

  const saveMaterial = async () => {
    if (!edit) return;
    if (!edit.name.trim()) return setError('Give the material a name.');
    setSaving(true);
    setError(null);
    const { id, ...fields } = edit;
    const row = { ...fields, name: fields.name.trim() };
    const { error } = id
      ? await supabase.from('quote_materials').update(row).eq('id', id)
      : await supabase.from('quote_materials').insert(row);
    setSaving(false);
    if (error) return setError(error.message);
    setEdit(null);
    load();
  };

  const removeMaterial = async () => {
    if (!edit?.id) return;
    if (!confirm(`Delete ${edit.name}? Build profiles that use it will show it as removed. Quotes already made keep their prices.`)) return;
    const { error } = await supabase.from('quote_materials').delete().eq('id', edit.id);
    if (error) return setError(error.message);
    setEdit(null);
    load();
  };

  return (
    <AdminLayout
      title="Materials & prices"
      subtitle="Every material in the unit it’s costed by, with each supplier’s latest price. The lowest is used on new quotes."
      actions={
        <>
          {suppliers.length > 0 && (materials?.length ?? 0) > 0 && (
            <Btn variant="outline" onClick={() => setListFor(suppliers.find((s) => s.active)?.id ?? suppliers[0].id)}>
              <Icon name="clipboard-check" className="text-base" />
              <span className="hidden sm:inline">Enter a price list</span>
            </Btn>
          )}
          <Btn onClick={() => setEdit(blankMat())}>
            <Icon name="plus" className="text-base" /> <span className="hidden sm:inline">Add material</span>
          </Btn>
        </>
      }
    >
      <ErrorNote error={error} />
      {!materials && !error && <Loading />}
      {materials && materials.length === 0 && (
        <Empty
          title="No materials yet"
          text="Add each material in the unit the formulas use: fiberglass mat and resin in kg, gelcoat in kg or L, and so on. Then add each supplier’s price."
        />
      )}
      {materials && materials.length > 0 && suppliers.length === 0 && (
        <p className="mb-6 rounded-2xl bg-[#fff8e6] px-5 py-3.5 text-[14px] text-[#8a5a00]">
          Add your suppliers first (Suppliers in the menu), then come back to enter their prices.
        </p>
      )}
      {materials &&
        materials.length > 0 &&
        MATERIAL_KINDS.map((kind) => {
          const inKind = materials.filter((m) => m.kind === kind.value);
          if (!inKind.length) return null;
          return (
            <Group key={kind.value} label={kind.label}>
              {inKind.map((m) => {
                const list = current.get(m.id) ?? [];
                const best = list[0];
                const bestAge = best ? daysOld(best.effective_date) : 0;
                const oldOthers = list.slice(1).filter((r) => daysOld(r.effective_date) > staleDays).length;
                const supplierCount = list.length === 0 ? 'No prices yet' : `${list.length} supplier${list.length === 1 ? '' : 's'}`;
                return (
                  <Row
                    key={m.id}
                    onClick={() => setEdit({ ...m })}
                    title={
                      <>
                        {m.name}
                        {!m.active && <span className="ml-2 align-middle"><Pill>Not in use</Pill></span>}
                      </>
                    }
                    sub={best ? `Lowest from ${supplierById.get(best.supplier_id)?.name ?? 'a removed supplier'} · ${supplierCount}` : supplierCount}
                    right={
                      best ? (
                        <>
                          <p className="whitespace-nowrap text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">
                            {peso(perUnit(best))}
                            <span className="text-[13px] font-normal text-[#86868b]"> / {m.unit}</span>
                          </p>
                          <div className="mt-1 flex justify-end">
                            {bestAge > staleDays ? (
                              <Pill tone="orange">{bestAge} days old</Pill>
                            ) : oldOthers > 0 ? (
                              <Pill tone="gray">{oldOthers} older price{oldOthers === 1 ? '' : 's'}</Pill>
                            ) : (
                              <span className="text-[12px] text-[#86868b]">{fmtDate(best.effective_date)}</span>
                            )}
                          </div>
                        </>
                      ) : (
                        <Pill tone="red">No price</Pill>
                      )
                    }
                  />
                );
              })}
            </Group>
          );
        })}

      <Drawer
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? edit.name || 'Edit material' : 'New material'}
        footer={
          <>
            {edit?.id && (
              <Btn variant="danger" onClick={removeMaterial} className="mr-auto">
                Delete
              </Btn>
            )}
            <Btn variant="outline" onClick={() => setEdit(null)}>
              Close
            </Btn>
            <Btn onClick={saveMaterial} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </Btn>
          </>
        }
      >
        {edit && (
          <>
            <FormSection title="Material">
              <Field label="Name" hint="As the team calls it, e.g. “Chopped strand mat 450 gsm”.">
                <TextInput value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} autoFocus={!edit.id} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Type">
                  <Select value={edit.kind} onChange={(e) => setEdit({ ...edit, kind: e.target.value as Material['kind'] })}>
                    {MATERIAL_KINDS.map((k) => (
                      <option key={k.value} value={k.value}>
                        {k.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Costed per" hint="Glass layers are always worked out in kg.">
                  <Select value={edit.unit} onChange={(e) => setEdit({ ...edit, unit: e.target.value })}>
                    {MATERIAL_UNITS.map((u) => (
                      <option key={u}>{u}</option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field label="Notes">
                <TextArea rows={2} value={edit.notes ?? ''} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} />
              </Field>
              <Toggle checked={edit.active} onChange={(v) => setEdit({ ...edit, active: v })} label={edit.active ? 'In use' : 'Not in use'} />
            </FormSection>
            {edit.id ? (
              <PriceSection
                material={edit as Material}
                suppliers={suppliers}
                rows={prices.filter((p) => p.material_id === edit.id)}
                staleDays={staleDays}
                onChange={load}
                onError={setError}
              />
            ) : (
              <p className="text-[12px] text-gray-400">Save the material first, then add supplier prices.</p>
            )}
          </>
        )}
      </Drawer>

      {listFor && materials && (
        <PriceListDrawer
          supplierId={listFor}
          setSupplierId={setListFor}
          suppliers={suppliers}
          materials={materials.filter((m) => m.active)}
          prices={prices}
          onClose={() => setListFor(null)}
          onSaved={() => {
            setListFor(null);
            load();
          }}
        />
      )}
    </AdminLayout>
  );
}

function PriceSection({
  material,
  suppliers,
  rows,
  staleDays,
  onChange,
  onError,
}: {
  material: Material;
  suppliers: Supplier[];
  rows: PriceRow[];
  staleDays: number;
  onChange: () => void;
  onError: (e: string | null) => void;
}) {
  const [supplierId, setSupplierId] = useState(suppliers.find((s) => s.active)?.id ?? '');
  const [draft, setDraft] = useState<PriceDraft>({ price: 0, purchase_unit: '', units_per_purchase: 1 });
  const [date, setDate] = useState(today());
  const [busy, setBusy] = useState(false);
  const supplierName = (id: string) => suppliers.find((s) => s.id === id)?.name ?? 'Removed supplier';
  const latest = latestPrices(rows).sort((a, b) => perUnit(a) - perUnit(b));

  // Start from the supplier's last price, so only what changed needs typing.
  useEffect(() => {
    const last = rows.find((r) => r.supplier_id === supplierId);
    setDraft(
      last
        ? { price: last.price, purchase_unit: last.purchase_unit ?? '', units_per_purchase: last.units_per_purchase }
        : { price: 0, purchase_unit: '', units_per_purchase: 1 },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supplierId]);

  const add = async () => {
    if (!supplierId) return onError('Pick a supplier.');
    if (!(draft.price > 0)) return onError('Enter the price.');
    if (!(draft.units_per_purchase > 0)) return onError(`Enter how many ${material.unit} are in one purchase unit.`);
    setBusy(true);
    onError(null);
    const { error } = await supabase.from('quote_prices').insert({
      material_id: material.id,
      supplier_id: supplierId,
      price: draft.price,
      purchase_unit: draft.purchase_unit.trim() || null,
      units_per_purchase: draft.units_per_purchase,
      effective_date: date,
    });
    setBusy(false);
    if (error) return onError(error.message);
    onChange();
  };

  const removeRow = async (id: string) => {
    if (!confirm('Delete this price entry?')) return;
    const { error } = await supabase.from('quote_prices').delete().eq('id', id);
    if (error) return onError(error.message);
    onChange();
  };

  return (
    <>
      <FormSection title="Current prices" hint={`Per ${material.unit}. The lowest is picked for new quotes unless the quote says otherwise.`}>
        {latest.length === 0 && <p className="text-[13px] text-gray-400">No prices yet.</p>}
        {latest.map((r, i) => {
          const age = daysOld(r.effective_date);
          return (
            <div key={r.id} className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-gray-800">
                  {supplierName(r.supplier_id)}
                  {i === 0 && latest.length > 1 && <span className="ml-2 text-[11px] font-medium text-emerald-600">lowest</span>}
                </p>
                <p className={`text-[11px] ${age > staleDays ? 'text-amber-600' : 'text-gray-400'}`}>
                  {peso(r.price)}
                  {r.purchase_unit ? ` per ${r.purchase_unit}` : ''} · {fmtDate(r.effective_date)}
                  {age > staleDays ? ` · ${age} days old` : ''}
                </p>
              </div>
              <p className="whitespace-nowrap text-[14px] font-semibold text-gray-800">
                {peso(perUnit(r))}
                <span className="text-[11px] font-normal text-gray-400"> /{material.unit}</span>
              </p>
            </div>
          );
        })}
      </FormSection>

      <FormSection title="Add a new price" hint="Older prices are kept as history. Quotes already made keep the price they used.">
        {suppliers.length === 0 ? (
          <p className="text-[13px] text-gray-400">Add a supplier first.</p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Supplier">
                <Select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                      {s.active ? '' : ' (not in use)'}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Date of the price list">
                <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Price (₱)">
                <NumInput value={draft.price} onChange={(v) => setDraft({ ...draft, price: v })} min={0} />
              </Field>
              <Field label="Sold per">
                <TextInput
                  value={draft.purchase_unit}
                  onChange={(e) => setDraft({ ...draft, purchase_unit: e.target.value })}
                  placeholder="drum"
                />
              </Field>
              <Field label={`${material.unit} in it`}>
                <NumInput value={draft.units_per_purchase} onChange={(v) => setDraft({ ...draft, units_per_purchase: v })} min={0} />
              </Field>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[12px] text-gray-500">
                = <span className="font-semibold text-gray-800">{peso(perUnit(draft))}</span> per {material.unit}
              </p>
              <Btn onClick={add} disabled={busy}>
                {busy ? 'Adding…' : 'Add price'}
              </Btn>
            </div>
          </>
        )}
      </FormSection>

      {rows.length > 0 && (
        <FormSection title="History">
          <div className="space-y-1">
            {rows.slice(0, 30).map((r) => (
              <div key={r.id} className="group flex items-center gap-2 text-[12px] text-gray-500">
                <span className="w-24 flex-shrink-0">{fmtDate(r.effective_date)}</span>
                <span className="min-w-0 flex-1 truncate">{supplierName(r.supplier_id)}</span>
                <span className="font-medium text-gray-700">
                  {peso(perUnit(r))}/{material.unit}
                </span>
                <button onClick={() => removeRow(r.id)} className="rounded p-1 text-gray-300 hover:text-red-500" title="Delete entry">
                  <Icon name="x" className="text-[13px]" />
                </button>
              </div>
            ))}
          </div>
        </FormSection>
      )}
    </>
  );
}

/** Type in a supplier's whole new price list at once. Only changed prices are saved. */
function PriceListDrawer({
  supplierId,
  setSupplierId,
  suppliers,
  materials,
  prices,
  onClose,
  onSaved,
}: {
  supplierId: string;
  setSupplierId: (id: string) => void;
  suppliers: Supplier[];
  materials: Material[];
  prices: PriceRow[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const lastFor = (mid: string) => prices.find((p) => p.material_id === mid && p.supplier_id === supplierId);
  const start = () =>
    Object.fromEntries(
      materials.map((m) => {
        const l = lastFor(m.id);
        return [m.id, { price: l?.price ?? 0, purchase_unit: l?.purchase_unit ?? '', units_per_purchase: l?.units_per_purchase ?? 1 }];
      }),
    ) as Record<string, PriceDraft>;
  const [rows, setRows] = useState(start);
  const [date, setDate] = useState(today());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setRows(start()), [supplierId]);

  const changed = materials.filter((m) => {
    const r = rows[m.id];
    const l = lastFor(m.id);
    if (!r || !(r.price > 0) || !(r.units_per_purchase > 0)) return false;
    return !l || l.price !== r.price || l.units_per_purchase !== r.units_per_purchase || (l.purchase_unit ?? '') !== r.purchase_unit.trim();
  });

  const save = async () => {
    if (changed.length === 0) return onClose();
    setBusy(true);
    const { error } = await supabase.from('quote_prices').insert(
      changed.map((m) => ({
        material_id: m.id,
        supplier_id: supplierId,
        price: rows[m.id].price,
        purchase_unit: rows[m.id].purchase_unit.trim() || null,
        units_per_purchase: rows[m.id].units_per_purchase,
        effective_date: date,
      })),
    );
    setBusy(false);
    if (error) return setError(error.message);
    onSaved();
  };

  return (
    <Drawer
      open
      onClose={onClose}
      title="Enter a price list"
      footer={
        <>
          <span className="mr-auto text-[12px] text-gray-400">
            {changed.length} price{changed.length === 1 ? '' : 's'} changed
          </span>
          <Btn variant="outline" onClick={onClose}>
            Cancel
          </Btn>
          <Btn onClick={save} disabled={busy || changed.length === 0}>
            {busy ? 'Saving…' : 'Save prices'}
          </Btn>
        </>
      }
    >
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Supplier">
          <Select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Date of the price list">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
      </div>
      <p className="text-[12px] text-gray-400">
        Each row starts with this supplier’s last price. Change what’s new and leave the rest. Leave the price at 0 for
        materials they don’t sell.
      </p>
      <div className="grid grid-cols-3 gap-2 px-3 text-[11px] font-semibold text-gray-500">
        <span>Price (₱)</span>
        <span>Sold per</span>
        <span>Qty in it</span>
      </div>
      <div className="-mt-2 space-y-3">
        {materials.map((m) => {
          const r = rows[m.id];
          if (!r) return null;
          const set = (p: Partial<PriceDraft>) => setRows({ ...rows, [m.id]: { ...r, ...p } });
          const isChanged = changed.includes(m);
          return (
            <div key={m.id} className={`rounded-xl border px-3 py-3 ${isChanged ? 'border-emerald-200 bg-emerald-50/40' : 'border-gray-100'}`}>
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <p className="truncate text-[13px] font-semibold text-gray-800">{m.name}</p>
                <p className="flex-shrink-0 text-[12px] text-gray-500">
                  {peso(perUnit(r))}/{m.unit}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <NumInput value={r.price} onChange={(v) => set({ price: v })} placeholder="Price" aria-label="Price" />
                <TextInput value={r.purchase_unit} onChange={(e) => set({ purchase_unit: e.target.value })} placeholder="drum" aria-label="Sold per" />
                <NumInput value={r.units_per_purchase} onChange={(v) => set({ units_per_purchase: v })} aria-label={`${m.unit} in it`} title={`${m.unit} in one purchase unit`} placeholder={m.unit} />
              </div>
            </div>
          );
        })}
      </div>
    </Drawer>
  );
}
