// Small pieces shared by the Quotes admin screens. Apple-like grouped lists.
import { ReactNode } from 'react';
import { card, inputBase } from '../ui';
import Icon from '../../../components/Icon';

export function ErrorNote({ error }: { error: string | null }) {
  if (!error) return null;
  const missing = /relation .* does not exist|schema cache|Could not find the table/i.test(error);
  return (
    <p className="mb-5 rounded-2xl bg-[#fff2f2] px-5 py-3.5 text-[14px] text-[#c10000]">
      {missing ? 'The Quotes tables are not set up yet. Run hulma-quotes.sql in the Supabase SQL editor, then reload.' : error}
    </p>
  );
}

export const Loading = () => <p className="py-20 text-center text-[15px] text-[#86868b]">Loading…</p>;

export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className={`${card} px-6 py-16 text-center`}>
      <p className="text-[21px] font-semibold tracking-[-0.015em] text-[#1d1d1f]">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-snug text-[#6e6e73]">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

/** A labelled, rounded group of rows, like iOS Settings. */
export function Group({ label, note, children }: { label?: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="mb-8 last:mb-0">
      {label && <p className="mb-2 px-1 text-[13px] font-semibold text-[#6e6e73]">{label}</p>}
      <div className={`${card} overflow-hidden`}>{children}</div>
      {note && <p className="mt-2 px-1 text-[13px] text-[#86868b]">{note}</p>}
    </section>
  );
}

/** One tappable row in a Group, with an inset hairline above it and a chevron. */
export function Row({
  onClick,
  title,
  sub,
  right,
  leading,
}: {
  onClick: () => void;
  title: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
  leading?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex w-full items-center gap-4 px-5 py-4 text-left transition-colors before:absolute before:left-5 before:right-0 before:top-0 before:h-px before:bg-black/[0.07] before:content-[''] first:before:hidden hover:bg-black/[0.02] active:bg-black/[0.04]"
    >
      {leading}
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 break-words text-[16px] font-medium leading-snug tracking-[-0.01em] text-[#1d1d1f]">{title}</p>
        {sub && <p className="mt-0.5 truncate text-[13px] text-[#86868b]">{sub}</p>}
      </div>
      {right && <div className="flex-shrink-0 text-right">{right}</div>}
      <Icon name="chevron-right" className="flex-shrink-0 text-[18px] text-[#c7c7cc] transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

const TONES = {
  gray: 'bg-[#f5f5f7] text-[#6e6e73]',
  green: 'bg-[#e8f5ec] text-[#1d7a3a]',
  orange: 'bg-[#fff4e5] text-[#b25000]',
  red: 'bg-[#fff0f0] text-[#d70015]',
  blue: 'bg-[#eaf3ff] text-[#0066cc]',
};
export function Pill({ tone = 'gray', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-[3px] text-[12px] font-medium ${TONES[tone]}`}>{children}</span>;
}

/** iOS-style segmented control. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="inline-flex rounded-[10px] bg-[#e8e8ed] p-[3px]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-[8px] px-3.5 py-1.5 text-[13px] font-medium transition-all ${
            value === o.value ? 'bg-white text-[#1d1d1f] shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : 'text-[#424245] hover:text-[#1d1d1f]'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Rounded grey search field. */
export function SearchField({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative min-w-[220px] flex-1">
      <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[16px] text-[#86868b]" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full bg-[#e8e8ed] py-2.5 pl-10 pr-4 text-[15px] text-[#1d1d1f] outline-none transition placeholder:text-[#86868b] focus:bg-white focus:ring-4 focus:ring-[#3F443F]/10"
      />
    </div>
  );
}

/** A number input that keeps what is typed (so "0." works) and reports a number. */
export function NumInput({
  value,
  onChange,
  className = '',
  ...rest
}: {
  value: number | null | undefined;
  onChange: (v: number) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  return (
    <input
      type="number"
      inputMode="decimal"
      step="any"
      value={value === null || value === undefined || Number.isNaN(value) ? '' : value}
      onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
      onWheel={(e) => (e.target as HTMLInputElement).blur()}
      className={`${inputBase} ${className}`}
      {...rest}
    />
  );
}
