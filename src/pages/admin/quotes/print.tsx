// The client's quotation: one A4 page to print or save as PDF. Shows selling
// prices only, never costs, suppliers or markup.
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from './db';
import { DEFAULT_SETTINGS, type SiteSettings } from '../../../lib/cms';
import { calculate, fmtDate, loadCatalog, peso, quoteLabel, takeSnapshot, type QuoteRow } from './model';

const ICON = '/images/39c992fc-c8b4-46e8-8a17-1e16cdb8536c_Hulma-Icon-Brown.webp';
const INK = '#3F443F';

export default function QuotePrint() {
  const { id } = useParams();
  const [q, setQ] = useState<QuoteRow | null>(null);
  const [contact, setContact] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      supabase.from('quotes').select('*').eq('id', id).maybeSingle(),
      supabase.from('site_settings').select('value').eq('key', 'contact').maybeSingle(),
    ]).then(async ([qr, sr]) => {
      if (qr.error || !qr.data) return setError(qr.error?.message ?? 'This quote was not found.');
      const row = qr.data as QuoteRow;
      // A quote saved from the editor always carries its prices. If one doesn't,
      // price it from the current catalog, as the editor would.
      if (!row.data.snapshot) {
        try {
          row.data = { ...row.data, snapshot: takeSnapshot(await loadCatalog()) };
        } catch (e) {
          return setError((e as Error).message);
        }
      }
      setQ(row);
      if (sr.data?.value) setContact({ ...DEFAULT_SETTINGS, ...(sr.data.value as Partial<SiteSettings>) });
    });
  }, [id]);

  useEffect(() => {
    if (q) document.title = `Quotation ${quoteLabel(q)}${q.project_name ? ` · ${q.project_name}` : ''}`;
  }, [q]);

  if (error) return <p className="p-10 text-center text-sm text-red-600">{error}</p>;
  if (!q) return <p className="p-10 text-center text-sm text-gray-400">Loading…</p>;

  const d = q.data;
  const r = calculate(d, 0);
  const date = q.created_at;
  const validUntil = d.validDays ? new Date(Date.parse(date) + d.validDays * 86_400_000).toISOString() : null;
  const terms = (d.terms ?? '').split('\n').map((t) => t.trim()).filter(Boolean);
  const vatPct = Number(d.vatPct) || 0;

  return (
    <div className="min-h-screen bg-[#eeeae3] py-8 font-sans text-gray-800 print:bg-white print:py-0">
      <style>{`@page { size: A4; margin: 14mm; } @media print { .no-print { display: none !important; } }`}</style>

      <div className="no-print mx-auto mb-4 flex max-w-[794px] items-center justify-between px-4">
        <p className="text-[13px] text-gray-500">To save a PDF, print and pick “Save as PDF”.</p>
        <button onClick={() => window.print()} className="rounded-xl px-4 py-2 text-[13px] font-semibold text-white" style={{ background: INK }}>
          Print / Save as PDF
        </button>
      </div>

      <div className="mx-auto max-w-[794px] bg-white px-12 py-12 shadow-sm print:max-w-none print:p-0 print:shadow-none">
        {/* header */}
        <div className="flex items-start justify-between gap-6 border-b border-gray-200 pb-6">
          <div className="flex items-center gap-3">
            <img src={ICON} alt="" className="h-12 w-12 object-contain" />
            <div>
              <p className="text-[20px] font-semibold leading-tight" style={{ color: INK }}>
                Hulma Cebu
              </p>
              <p className="text-[12px] leading-snug text-gray-500">
                {[contact.address, contact.addressLine2].filter(Boolean).join(', ')}
                <br />
                {[contact.phone, contact.email].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[22px] font-semibold tracking-wide" style={{ color: INK }}>
              QUOTATION
            </p>
            <p className="text-[12px] text-gray-500">No. {quoteLabel(q)}</p>
            <p className="text-[12px] text-gray-500">Date {fmtDate(date)}</p>
            {validUntil && <p className="text-[12px] text-gray-500">Valid until {fmtDate(validUntil)}</p>}
          </div>
        </div>

        {/* client */}
        <div className="grid grid-cols-2 gap-6 py-6 text-[13px]">
          <div>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-gray-400">Prepared for</p>
            {q.client_name && <p className="font-semibold">{q.client_name}</p>}
            {q.client_company && <p>{q.client_company}</p>}
            {[q.client_phone, q.client_email].filter(Boolean).map((v) => (
              <p key={v} className="text-gray-500">
                {v}
              </p>
            ))}
          </div>
          {q.project_name && (
            <div>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-gray-400">Project</p>
              <p className="font-semibold">{q.project_name}</p>
            </div>
          )}
        </div>

        {/* lines */}
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-y border-gray-200 text-left text-[11px] uppercase tracking-wider text-gray-500">
              <th className="py-2 pr-2 font-semibold">Description</th>
              <th className="py-2 text-right font-semibold">Qty</th>
              <th className="py-2 text-right font-semibold">Unit price</th>
              <th className="py-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {r.clientLines.map((l, i) => (
              <tr key={i} className="border-b border-gray-100 align-top">
                <td className="py-2.5 pr-4">
                  {l.label}
                  {i < d.items.length && <Size item={d.items[i]} />}
                </td>
                <td className="py-2.5 text-right">{l.qty.toLocaleString('en-PH')}</td>
                <td className="whitespace-nowrap py-2.5 pl-3 text-right">{peso(l.unitPrice)}</td>
                <td className="whitespace-nowrap py-2.5 pl-3 text-right">{peso(l.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* totals */}
        <div className="ml-auto mt-4 w-[300px] text-[13px]">
          {d.vatMode === 'add' && (
            <>
              <TotalRow label="Subtotal" value={r.selling} />
              <TotalRow label={`VAT ${vatPct}%`} value={r.vat} />
            </>
          )}
          <div className="mt-1 flex items-baseline justify-between border-t-2 pt-2" style={{ borderColor: INK }}>
            <span className="font-semibold">Total</span>
            <span className="text-[18px] font-semibold" style={{ color: INK }}>
              {peso(r.grandTotal)}
            </span>
          </div>
          {d.vatMode === 'included' && <p className="mt-1 text-right text-[11px] text-gray-500">Includes {peso(r.vat)} VAT ({vatPct}%)</p>}
        </div>

        {terms.length > 0 && (
          <div className="mt-10 text-[12px] text-gray-600">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-gray-400">Terms</p>
            <ul className="list-disc space-y-0.5 pl-4">
              {terms.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-14 grid grid-cols-2 gap-10 text-[12px] text-gray-500">
          <div>
            <div className="h-10 border-b border-gray-300" />
            <p className="mt-1">Prepared by, Hulma Cebu</p>
          </div>
          <div>
            <div className="h-10 border-b border-gray-300" />
            <p className="mt-1">Accepted by client, date</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Size({ item }: { item: QuoteRow['data']['items'][number] }) {
  const parts = [item.length, item.width].filter((v) => Number(v) > 0);
  if (parts.length < 2) return null;
  const t = Number(item.thickness) > 0 ? ` × ${item.thickness} mm` : '';
  return (
    <span className="block text-[11px] text-gray-500">
      {parts.join(' × ')} {item.unit}
      {t}
    </span>
  );
}

function TotalRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between py-0.5 text-gray-600">
      <span>{label}</span>
      <span>{peso(value)}</span>
    </div>
  );
}
