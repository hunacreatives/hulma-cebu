import { useEffect, useState } from 'react';
import { supabase } from '../quotes/db';
import AdminLayout from '../AdminLayout';
import { Btn, Drawer, Field, TextArea, TextInput, Toggle } from '../ui';
import Icon from '../../../components/Icon';
import type { Supplier } from '../quotes/model';
import { ErrorNote, Empty, Group, Loading, Pill, Row } from './shared';

const blank = (): Omit<Supplier, 'id'> & { id?: string } => ({
  name: '',
  contact: '',
  phone: '',
  email: '',
  notes: '',
  active: true,
});

export default function SuppliersAdmin() {
  const [rows, setRows] = useState<Supplier[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [edit, setEdit] = useState<ReturnType<typeof blank> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data, error } = await supabase.from('quote_suppliers').select('*').order('name');
    if (error) return setError(error.message);
    setRows(data as Supplier[]);
  };
  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!edit) return;
    if (!edit.name.trim()) return setError('Give the supplier a name.');
    setSaving(true);
    setError(null);
    const { id, ...fields } = edit;
    const row = { ...fields, name: fields.name.trim() };
    const { error } = id
      ? await supabase.from('quote_suppliers').update(row).eq('id', id)
      : await supabase.from('quote_suppliers').insert(row);
    setSaving(false);
    if (error) return setError(error.message);
    setEdit(null);
    load();
  };

  const remove = async () => {
    if (!edit?.id) return;
    if (!confirm(`Delete ${edit.name}? Its price history goes too. Quotes already made keep their prices.`)) return;
    const { error } = await supabase.from('quote_suppliers').delete().eq('id', edit.id);
    if (error) return setError(error.message);
    setEdit(null);
    load();
  };

  return (
    <AdminLayout
      title="Suppliers"
      subtitle="Who Hulma buys materials from. Their prices go under Materials & prices."
      actions={
        <Btn onClick={() => setEdit(blank())}>
          <Icon name="plus" className="text-base" /> Add supplier
        </Btn>
      }
    >
      <ErrorNote error={error} />
      {!rows && !error && <Loading />}
      {rows && rows.length === 0 && (
        <Empty
          title="No suppliers yet"
          text="Add each supplier you buy materials from. Their prices go in under Materials & prices."
        />
      )}
      {rows && rows.length > 0 && (
        <Group>
          {rows.map((s) => (
            <Row
              key={s.id}
              onClick={() => setEdit({ ...s })}
              leading={
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#f5f5f7] text-[15px] font-semibold text-[#3F443F]">
                  {s.name.trim()[0]?.toUpperCase() ?? '?'}
                </span>
              }
              title={s.name}
              sub={[s.contact, s.phone, s.email].filter(Boolean).join(' · ') || 'No contact details'}
              right={!s.active ? <Pill>Not in use</Pill> : undefined}
            />
          ))}
        </Group>
      )}

      <Drawer
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? 'Edit supplier' : 'New supplier'}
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
            <Field label="Name">
              <TextInput value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} autoFocus />
            </Field>
            <Field label="Contact person">
              <TextInput value={edit.contact ?? ''} onChange={(e) => setEdit({ ...edit, contact: e.target.value })} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Phone">
                <TextInput value={edit.phone ?? ''} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} />
              </Field>
              <Field label="Email">
                <TextInput type="email" value={edit.email ?? ''} onChange={(e) => setEdit({ ...edit, email: e.target.value })} />
              </Field>
            </div>
            <Field label="Notes" hint="Payment terms, delivery days, anything the team should know.">
              <TextArea rows={3} value={edit.notes ?? ''} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} />
            </Field>
            <Toggle
              checked={edit.active}
              onChange={(v) => setEdit({ ...edit, active: v })}
              label={edit.active ? 'In use for new quotes' : 'Not in use for new quotes'}
            />
          </>
        )}
      </Drawer>
    </AdminLayout>
  );
}
