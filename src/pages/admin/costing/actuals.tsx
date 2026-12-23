import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminPath, supabase } from '../quotes/db';
import AdminLayout from '../AdminLayout';
import { Btn, card } from '../ui';
import Icon from '../../../components/Icon';
import { PROFILE_CATEGORIES, fmtDate, fmtQty, peso } from '../quotes/model';
import { Empty, ErrorNote, Group, Loading, Pill, Row } from './shared';
import { PROJECTS_NEEDED, basisShort, computeJob, estimates, fmtSize, normalizeJobData, type EstimateGroup, type JobRow } from './actuals-model';

const catLabel = (c: string) => PROFILE_CATEGORIES.find((x) => x.value === c)?.label ?? 'Custom';

export default function ActualsAdmin() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<JobRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('quote_jobs')
      .select('*')
      .order('finished_on', { ascending: false })
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) return setError(error.message);
        setRows((data as JobRow[]).map((j) => ({ ...j, data: normalizeJobData(j.data) })));
      });
  }, []);

  const groups = useMemo(() => (rows ? estimates(rows) : []), [rows]);
  const logged = rows?.length ?? 0;

  return (
    <AdminLayout
      title="Actual costs"
      subtitle="What each finished project really used: materials, quantities and man-hours. After 5 projects, the averages are good enough to estimate from."
      actions={
        <Link to={adminPath('/costing/actuals/new')}>
          <Btn>
            <Icon name="plus" className="text-base" /> Log a project
          </Btn>
        </Link>
      }
    >
      <ErrorNote error={error} />
      {!rows && !error && <Loading />}
      {rows && rows.length === 0 && (
        <Empty
          title="No projects logged yet"
          text="After each project, log the materials actually used (qty, unit, cost), the size in m² or linear metres, and the man-hours. Five projects in, you have real numbers to quote from."
        >
          <Link to={adminPath('/costing/actuals/new')}>
            <Btn>Log a project</Btn>
          </Link>
        </Empty>
      )}

      {rows && rows.length > 0 && (
        <>
          <Progress logged={logged} />
          {groups.map((g) => (
            <EstimateCard key={`${g.category}|${g.basis}`} g={g} />
          ))}

          <Group label="Logged projects">
            {rows.map((j) => {
              const r = computeJob(j.basis, j.data);
              const u = basisShort(j.basis);
              return (
                <Row
                  key={j.id}
                  onClick={() => navigate(adminPath(`/costing/actuals/${j.id}`))}
                  title={j.name || 'Untitled project'}
                  sub={[catLabel(j.category), r.size > 0 ? fmtSize(j.basis, r) : 'No size yet', r.manHours > 0 ? `${fmtQty(r.manHours)} man-hours` : '', fmtDate(j.finished_on)]
                    .filter(Boolean)
                    .join(' · ')}
                  right={
                    <>
                      <p className="whitespace-nowrap text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">{peso(r.totalCost, 0)}</p>
                      {r.size > 0 && (
                        <p className="mt-0.5 whitespace-nowrap text-[13px] text-[#86868b]">
                          {peso(r.laborCost > 0 ? r.totalPer : r.materialPer, 0)}/{u}
                        </p>
                      )}
                    </>
                  }
                />
              );
            })}
          </Group>
        </>
      )}
    </AdminLayout>
  );
}

function Progress({ logged }: { logged: number }) {
  const done = logged >= PROJECTS_NEEDED;
  return (
    <div className={`${card} mb-8 p-6`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">
          {done ? `${logged} projects logged` : `${logged} of ${PROJECTS_NEEDED} projects logged`}
        </p>
        {done ? <Pill tone="green">Enough to estimate</Pill> : <Pill tone="orange">Rough until {PROJECTS_NEEDED}</Pill>}
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#e8e8ed]">
        <div className="h-full rounded-full bg-[#3F443F] transition-all" style={{ width: `${Math.min(100, (logged / PROJECTS_NEEDED) * 100)}%` }} />
      </div>
      <p className="mt-3 text-[13px] leading-snug text-[#6e6e73]">
        {done
          ? 'Keep logging every project: each one makes the averages below more accurate. Use them to set the rates in Build profiles.'
          : `Log ${PROJECTS_NEEDED - logged} more finished project${PROJECTS_NEEDED - logged === 1 ? '' : 's'} before quoting from these averages. Keep logging after that too: the more projects, the closer the estimate.`}
      </p>
    </div>
  );
}

function EstimateCard({ g }: { g: EstimateGroup }) {
  const u = basisShort(g.basis);
  const label = catLabel(g.category);
  return (
    <Group
      label={`${label === 'Custom' ? 'Custom' : `${label}s`}, per ${u} · from ${g.jobs} project${g.jobs === 1 ? '' : 's'}, ${fmtQty(g.size)} ${u} in all`}
      note={g.jobs > 1 && g.high > g.low ? `Materials ranged from ${peso(g.low, 0)} to ${peso(g.high, 0)} per ${u} across these projects.` : undefined}
    >
      <Stat label={`Materials per ${u}`} value={peso(g.materialPer, 0)} />
      <Stat label={`Man-hours per ${u}`} value={g.manHoursPer > 0 ? fmtQty(g.manHoursPer) : '—'} />
      {g.totalPer !== null && <Stat label={`Materials + labor per ${u}`} value={peso(g.totalPer, 0)} />}
      {g.usage.map((x) => (
        <Stat
          key={`${x.name}|${x.unit}`}
          label={x.name}
          sub={x.jobs < g.jobs ? `Used in ${x.jobs} of ${g.jobs} projects` : undefined}
          value={`${fmtQty(x.per, 3)} ${x.unit}/${u}`}
          muted
        />
      ))}
    </Group>
  );
}

function Stat({ label, sub, value, muted }: { label: string; sub?: string; value: string; muted?: boolean }) {
  return (
    <div className="relative flex items-baseline justify-between gap-4 px-5 py-3.5 before:absolute before:left-5 before:right-0 before:top-0 before:h-px before:bg-black/[0.07] before:content-[''] first:before:hidden">
      <div className="min-w-0">
        <p className={`text-[15px] ${muted ? 'text-[#424245]' : 'font-medium text-[#1d1d1f]'}`}>{label}</p>
        {sub && <p className="text-[12px] text-[#86868b]">{sub}</p>}
      </div>
      <p className={`whitespace-nowrap text-[15px] ${muted ? 'text-[#424245]' : 'font-semibold text-[#1d1d1f]'}`}>{value}</p>
    </div>
  );
}
