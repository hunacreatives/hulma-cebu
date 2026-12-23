import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminPath, supabase } from './db';
import AdminLayout from '../AdminLayout';
import { Btn } from '../ui';
import Icon from '../../../components/Icon';
import { Empty, ErrorNote, Group, Loading, Pill, Row, SearchField, Segmented } from '../costing/shared';
import { STATUSES, fmtDate, peso, quoteLabel, type QuoteRow } from './model';

type ListRow = Omit<QuoteRow, 'data'>;
let cache: ListRow[] | null = null;

const STATUS_TONE = { draft: 'gray', sent: 'blue', approved: 'green', declined: 'red' } as const;

export default function QuotesAdmin() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<ListRow[] | null>(cache);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    supabase
      .from('quotes')
      .select('id,number,revision,parent_id,status,client_name,client_company,client_email,client_phone,project_name,category,total_cost,selling_price,grand_total,created_at,updated_at')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) return setError(error.message);
        cache = data as ListRow[];
        setRows(cache);
      });
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows ?? []).filter(
      (r) =>
        (!status || r.status === status) &&
        (!q || [r.number, r.client_name, r.client_company, r.project_name].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [rows, query, status]);

  return (
    <AdminLayout
      title="Quotations"
      subtitle="Every quote, from first draft to approved. Prices are worked out from the build profiles and supplier prices."
      actions={
        <Link to={adminPath('/quotes/new')}>
          <Btn>
            <Icon name="plus" className="text-base" /> New quote
          </Btn>
        </Link>
      }
    >
      <ErrorNote error={error} />
      {!rows && !error && <Loading />}
      {rows && rows.length === 0 && (
        <Empty
          title="No quotations yet"
          text="Set up suppliers, materials and build profiles first, so new quotes can be costed automatically. You can still make a quote by hand before then."
        >
          <Link to={adminPath('/costing/materials')}>
            <Btn variant="outline">Materials & prices</Btn>
          </Link>
          <Link to={adminPath('/quotes/new')}>
            <Btn>New quote</Btn>
          </Link>
        </Empty>
      )}
      {rows && rows.length > 0 && (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <SearchField value={query} onChange={setQuery} placeholder="Search client, project or quote number" />
            <div className="overflow-x-auto">
              <Segmented value={status} onChange={setStatus} options={[{ value: '', label: 'All' }, ...STATUSES.map((s) => ({ value: s.value as string, label: s.label }))]} />
            </div>
          </div>
          {shown.length === 0 ? (
            <p className="py-16 text-center text-[15px] text-[#86868b]">No quotes match.</p>
          ) : (
            <Group>
              {shown.map((r) => {
                const s = STATUSES.find((x) => x.value === r.status) ?? STATUSES[0];
                return (
                  <Row
                    key={r.id}
                    onClick={() => navigate(adminPath(`/quotes/${r.id}`))}
                    title={r.project_name || 'Untitled project'}
                    sub={`${quoteLabel(r)} · ${[r.client_name, r.client_company].filter(Boolean).join(', ') || 'No client yet'} · ${fmtDate(r.created_at)}`}
                    right={
                      <>
                        <p className="whitespace-nowrap text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">{peso(Number(r.grand_total), 0)}</p>
                        <div className="mt-1 flex justify-end">
                          <Pill tone={STATUS_TONE[s.value]}>{s.label}</Pill>
                        </div>
                      </>
                    }
                  />
                );
              })}
            </Group>
          )}
        </>
      )}
    </AdminLayout>
  );
}
