import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../quotes/db';
import AdminLayout from '../AdminLayout';
import { Btn, Drawer, Field, FormSection, Select, TextArea, TextInput, Toggle } from '../ui';
import Icon from '../../../components/Icon';
import {
  LINE_METHODS,
  PROFILE_CATEGORIES,
  normalizeProfile,
  type LineMethod,
  type Material,
  type Profile,
  type ProfileLine,
} from '../quotes/model';
import { Empty, ErrorNote, Group, Loading, NumInput, Pill, Row } from './shared';

type Edit = Omit<Profile, 'id'> & { id?: string };
const blank = (): Edit => ({
  name: '',
  category: 'panel',
  description: '',
  area_factor: 1,
  lines: [],
  labor_per_m2: 0,
  labor_per_piece: 0,
  active: true,
});

export default function ProfilesAdmin() {
  const [rows, setRows] = useState<Profile[] | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [edit, setEdit] = useState<Edit | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [p, m] = await Promise.all([
      supabase.from('quote_profiles').select('*').order('category').order('name'),
      supabase.from('quote_materials').select('*').order('kind').order('name'),
    ]);
    const err = p.error ?? m.error;
    if (err) return setError(err.message);
    setRows((p.data as Profile[]).map(normalizeProfile));
    setMaterials(m.data as Material[]);
  };
  useEffect(() => {
    load();
  }, []);

  const matName = useMemo(() => new Map(materials.map((m) => [m.id, m])), [materials]);

  const save = async () => {
    if (!edit) return;
    if (!edit.name.trim()) return setError('Give the profile a name.');
    setSaving(true);
    setError(null);
    const { id, ...fields } = edit;
    const row = { ...fields, name: fields.name.trim(), lines: fields.lines.filter((l) => l.material_id) };
    const { error } = id
      ? await supabase.from('quote_profiles').update(row).eq('id', id)
      : await supabase.from('quote_profiles').insert(row);
    setSaving(false);
    if (error) return setError(error.message);
    setEdit(null);
    load();
  };

  const remove = async () => {
    if (!edit?.id) return;
    if (!confirm(`Delete ${edit.name}? Quotes already made keep the formula they used.`)) return;
    const { error } = await supabase.from('quote_profiles').delete().eq('id', edit.id);
    if (error) return setError(error.message);
    setEdit(null);
    load();
  };

  const setLine = (i: number, patch: Partial<ProfileLine>) =>
    edit && setEdit({ ...edit, lines: edit.lines.map((l, k) => (k === i ? { ...l, ...patch } : l)) });

  return (
    <AdminLayout
      title="Build profiles"
      subtitle="Saved recipes for how Hulma builds. Pick one on a quote and the materials are worked out from the size."
      actions={
        <Btn onClick={() => setEdit(blank())}>
          <Icon name="plus" className="text-base" /> Add profile
        </Btn>
      }
    >
      <ErrorNote error={error} />
      {!rows && !error && <Loading />}
      {rows && rows.length === 0 && (
        <Empty
          title="No build profiles yet"
          text="A build profile is a saved recipe, like “Panel, 2 layers of 450 gsm mat, 2:1 resin, gelcoat”. Pick it on a quote and the materials are worked out from the size."
        />
      )}
      {rows &&
        rows.length > 0 &&
        PROFILE_CATEGORIES.map((c) => {
          const inCat = rows.filter((p) => p.category === c.value);
          if (!inCat.length) return null;
          return (
            <Group key={c.value} label={c.label === 'Custom' ? 'Custom' : `${c.label}s`}>
              {inCat.map((p) => (
                <Row
                  key={p.id}
                  onClick={() => setEdit({ ...p, lines: p.lines.map((l) => ({ ...l })) })}
                  title={p.name}
                  sub={
                    p.lines.length === 0
                      ? 'No materials yet'
                      : p.lines.map((l) => matName.get(l.material_id)?.name ?? 'Removed material').join(' · ')
                  }
                  right={
                    !p.active ? (
                      <Pill>Not in use</Pill>
                    ) : (
                      <span className="text-[13px] text-[#86868b]">
                        {p.lines.length} material{p.lines.length === 1 ? '' : 's'}
                      </span>
                    )
                  }
                />
              ))}
            </Group>
          );
        })}

      <Drawer
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? 'Edit build profile' : 'New build profile'}
        footer={
          <>
            {edit?.id && (
              <Btn variant="danger" onClick={remove} className="mr-auto">
                Delete
              </Btn>
            )}
            <Btn variant="outline" onClick={() => setEdit(null)}>
              Cancel
            </Btn>
            <Btn onClick={save} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </Btn>
          </>
        }
      >
        {edit && (
          <>
            <FormSection title="Profile">
              <Field label="Name">
                <TextInput value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="Panel, standard" autoFocus={!edit.id} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Category">
                  <Select value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value as Profile['category'] })}>
                    {PROFILE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Surface factor" hint="1 for flat panels. For 3D pieces, surface area ÷ (length × width).">
                  <NumInput value={edit.area_factor} onChange={(v) => setEdit({ ...edit, area_factor: v })} min={0} />
                </Field>
              </div>
              <Field label="Description" hint="For the team only.">
                <TextArea rows={2} value={edit.description ?? ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
              </Field>
            </FormSection>

            <FormSection
              title="Materials"
              hint="How much of each material one build uses. Glass layers are counted first, so resin can be set as a ratio to the glass weight."
            >
              {materials.length === 0 && <p className="text-[13px] text-gray-400">Add materials first, under Materials & prices.</p>}
              {edit.lines.map((l, i) => {
                const m = matName.get(l.material_id);
                const method = LINE_METHODS.find((x) => x.value === l.method);
                return (
                  <div key={i} className="space-y-3 rounded-2xl bg-[#f5f5f7] p-4">
                    <div className="flex gap-2">
                      <Select value={l.material_id} onChange={(e) => setLine(i, { material_id: e.target.value })} className="flex-1">
                        <option value="">Pick a material…</option>
                        {materials.map((mm) => (
                          <option key={mm.id} value={mm.id}>
                            {mm.name} ({mm.unit})
                          </option>
                        ))}
                      </Select>
                      <button
                        type="button"
                        onClick={() => setEdit({ ...edit, lines: edit.lines.filter((_, k) => k !== i) })}
                        className="rounded-xl px-2 text-gray-300 hover:bg-red-50 hover:text-red-500"
                        title="Remove"
                      >
                        <Icon name="x" />
                      </button>
                    </div>
                    <Select value={l.method} onChange={(e) => setLine(i, { method: e.target.value as LineMethod })}>
                      {LINE_METHODS.map((x) => (
                        <option key={x.value} value={x.value}>
                          {x.label}
                        </option>
                      ))}
                    </Select>
                    <div className="grid grid-cols-3 gap-2">
                      {l.method === 'layers' ? (
                        <>
                          <Field label="Layers">
                            <NumInput value={l.layers ?? 0} onChange={(v) => setLine(i, { layers: v })} min={0} />
                          </Field>
                          <Field label="gsm">
                            <NumInput value={l.gsm ?? 0} onChange={(v) => setLine(i, { gsm: v })} min={0} />
                          </Field>
                        </>
                      ) : (
                        <div className="col-span-2">
                          <Field label={rateLabel(l.method, m?.unit)}>
                            <NumInput value={l.rate ?? 0} onChange={(v) => setLine(i, { rate: v })} min={0} />
                          </Field>
                        </div>
                      )}
                      <Field label="Waste %">
                        <NumInput value={l.waste_pct ?? 0} onChange={(v) => setLine(i, { waste_pct: v })} min={0} />
                      </Field>
                    </div>
                    <p className="text-[11px] text-gray-400">{method?.help}</p>
                    {l.method === 'layers' && m && m.unit !== 'kg' && (
                      <p className="text-[11px] text-amber-600">Layers give kg, but {m.name} is costed per {m.unit}. Set it to kg.</p>
                    )}
                  </div>
                );
              })}
              {materials.length > 0 && (
                <Btn
                  variant="outline"
                  onClick={() =>
                    setEdit({
                      ...edit,
                      lines: [...edit.lines, { material_id: '', method: edit.lines.some((x) => x.method === 'layers') ? 'glass_ratio' : 'layers', layers: 0, gsm: 0, rate: 0, waste_pct: 0 }],
                    })
                  }
                >
                  <Icon name="plus" className="text-base" /> Add material
                </Btn>
              )}
            </FormSection>

            <FormSection title="Labor" hint="Leave at 0 if labor is added on each quote instead. Both can be used together.">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="₱ per m² of surface">
                  <NumInput value={edit.labor_per_m2} onChange={(v) => setEdit({ ...edit, labor_per_m2: v })} min={0} />
                </Field>
                <Field label="₱ per piece">
                  <NumInput value={edit.labor_per_piece} onChange={(v) => setEdit({ ...edit, labor_per_piece: v })} min={0} />
                </Field>
              </div>
            </FormSection>

            <Toggle checked={edit.active} onChange={(v) => setEdit({ ...edit, active: v })} label={edit.active ? 'In use for new quotes' : 'Not in use for new quotes'} />
          </>
        )}
      </Drawer>
    </AdminLayout>
  );
}

function rateLabel(method: LineMethod, unit = '') {
  switch (method) {
    case 'per_m2':
      return `${unit} per m²`;
    case 'glass_ratio':
      return `${unit} per kg of glass`;
    case 'per_m3':
      return `${unit} per m³`;
    case 'per_piece':
      return `${unit} per piece`;
    default:
      return `${unit} per item`;
  }
}
