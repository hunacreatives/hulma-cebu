import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../quotes/db';
import AdminLayout from '../AdminLayout';
import { Btn, Field, FormSection, TextArea, card } from '../ui';
import { DEFAULT_QUOTE_SETTINGS, peso, type QuoteSettings } from '../quotes/model';
import { ErrorNote, Loading, NumInput } from './shared';

export default function QuoteSettingsAdmin() {
  const [values, setValues] = useState<QuoteSettings | null>(null);
  const [saved, setSaved] = useState<QuoteSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    supabase
      .from('quote_settings')
      .select('value')
      .eq('key', 'defaults')
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) return setError(error.message);
        const v = { ...DEFAULT_QUOTE_SETTINGS, ...((data?.value as Partial<QuoteSettings>) ?? {}) };
        setValues(v);
        setSaved(v);
      });
  }, []);

  const dirty = useMemo(() => JSON.stringify(values) !== JSON.stringify(saved), [values, saved]);
  const hulma = values?.markupPct ?? 0;
  const owner = values?.ownerMarkupPct ?? 0;
  const m = (hulma + owner) / 100;
  const margin = m > -1 ? (m / (1 + m)) * 100 : 0;
  // A worked example on ₱100,000 of cost, so the split is easy to see.
  const ex = 100_000;

  const save = async () => {
    if (!values) return;
    setSaving(true);
    setError(null);
    // Sole proprietorship, not VAT-registered: always saved as no VAT.
    const { error } = await supabase.from('quote_settings').upsert({ key: 'defaults', value: { ...values, vatMode: 'none' } });
    setSaving(false);
    if (error) return setError(error.message);
    setSaved(values);
    setNotice(true);
  };

  return (
    <AdminLayout
      title="Quote settings"
      actions={
        <Btn onClick={save} disabled={!dirty || saving}>
          {saving ? 'Saving…' : 'Save'}
        </Btn>
      }
    >
      <div className="max-w-2xl space-y-5">
        <ErrorNote error={error} />
        {notice && !dirty && (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800">
            Saved. New quotes start with these. Quotes already made keep their own.
          </p>
        )}
        {!values && !error && <Loading />}
        {values && (
          <>
            <div className={`${card} p-6`}>
              <FormSection
                title="Markup"
                hint="The starting markups on every new quote. Both can be changed on each quote. Both are a % of the project cost, added together."
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Masaya markup (%)" hint="The owner’s share, kept separate.">
                    <NumInput value={values.ownerMarkupPct} onChange={(v) => setValues({ ...values, ownerMarkupPct: v })} min={0} />
                  </Field>
                  <Field label="Hulma markup (%)" hint="The company’s markup.">
                    <NumInput value={values.markupPct} onChange={(v) => setValues({ ...values, markupPct: v })} min={0} />
                  </Field>
                </div>
                <div className="rounded-xl bg-gray-50 px-4 py-3 text-[12px] text-gray-600">
                  <p className="mb-2 font-semibold text-gray-700">On ₱100,000 of project cost:</p>
                  <div className="space-y-1">
                    <ExampleRow label={`Masaya markup (${owner}%)`} value={(ex * owner) / 100} />
                    <ExampleRow label={`Hulma markup (${hulma}%)`} value={(ex * hulma) / 100} />
                    <ExampleRow label="Selling price" value={ex * (1 + m)} strong />
                  </div>
                  <p className="mt-2 text-gray-500">
                    {hulma + owner}% total markup on cost is a <b className="text-gray-700">{margin.toFixed(1)}% margin</b> on the selling price. Markup is
                    added to cost; margin is the share of the price that is profit. Quotes carry no VAT.
                  </p>
                </div>
              </FormSection>
            </div>
            <div className={`${card} p-6`}>
              <FormSection title="Prices and quotations">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Warn when a price is older than (days)">
                    <NumInput value={values.staleDays} onChange={(v) => setValues({ ...values, staleDays: v })} min={0} />
                  </Field>
                  <Field label="Quotation valid for (days)">
                    <NumInput value={values.validDays} onChange={(v) => setValues({ ...values, validDays: v })} min={0} />
                  </Field>
                </div>
                <Field label="Terms" hint="One per line. Printed at the bottom of every quotation; each quote can change its own.">
                  <TextArea rows={5} value={values.terms} onChange={(e) => setValues({ ...values, terms: e.target.value })} />
                </Field>
              </FormSection>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

function ExampleRow({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? 'border-t border-gray-200 pt-1 font-semibold text-gray-800' : ''}`}>
      <span>{label}</span>
      <span>{peso(value, 0)}</span>
    </div>
  );
}
