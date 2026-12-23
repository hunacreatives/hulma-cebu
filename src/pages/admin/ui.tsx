// Form primitives for the Hulma admin. Apple-like: quiet surfaces, pill buttons, Hulma green.
import { ReactNode, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

const INK = "#3F443F";

export const card =
  "rounded-[18px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.05]";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-[#424245]">
        {label}
      </span>
      {children}
      {hint && (
        <span className="mt-1.5 block text-[12px] leading-snug text-[#86868b]">{hint}</span>
      )}
    </label>
  );
}

export const inputBase =
  "w-full rounded-xl border border-[#d2d2d7] bg-white px-3.5 py-2.5 text-[15px] text-[#1d1d1f] outline-none transition placeholder:text-[#86868b] focus:border-[#3F443F] focus:ring-4 focus:ring-[#3F443F]/10 disabled:bg-[#f5f5f7] disabled:text-[#6e6e73]";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputBase} ${props.className ?? ""}`} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`${inputBase} resize-y leading-relaxed ${props.className ?? ""}`}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${inputBase} ${props.className ?? ""}`} />;
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-3 text-[14px] text-[#1d1d1f]"
    >
      <span
        className={`inline-flex h-[28px] w-[46px] items-center rounded-full p-[2px] transition-colors duration-200 ${
          checked ? "bg-[#3F443F]" : "bg-[#e9e9eb]"
        }`}
      >
        <span
          className={`h-6 w-6 rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.2)] transition-transform duration-200 ${
            checked ? "translate-x-[18px]" : "translate-x-0"
          }`}
        />
      </span>
      {label}
    </button>
  );
}

export function Btn({
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "danger";
}) {
  const styles = {
    primary: "bg-[#3F443F] text-white hover:bg-[#2f332f]",
    outline: "bg-white text-[#1d1d1f] ring-1 ring-inset ring-[#d2d2d7] hover:bg-[#fafafa]",
    ghost: "text-[#3F443F] hover:bg-black/[0.04]",
    danger: "text-[#e30000] hover:bg-red-50",
  }[variant];
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-[18px] py-2 text-[14px] font-medium transition-colors active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${styles} ${className}`}
    />
  );
}

/** A titled block inside a form Drawer. */
export function FormSection({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-black/[0.06] pt-5 first:border-t-0 first:pt-0">
      <p className="text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">{title}</p>
      {hint && <p className="mt-1 text-[13px] leading-snug text-[#6e6e73]">{hint}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

/** Chip / tag editor for a string[] — type + Enter (or comma) to add. */
export function TagInput({
  value,
  onChange,
  placeholder,
  suggestions,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
}) {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useRef(
    `tags-${Math.random().toString(36).slice(2, 8)}`,
  ).current;

  const add = (raw: string) => {
    const v = raw.trim();
    if (!v || value.includes(v)) {
      setText("");
      return;
    }
    onChange([...value, v]);
    setText("");
  };

  const remove = (i: number) => onChange(value.filter((_, x) => x !== i));

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="flex flex-wrap items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-2 py-2 focus-within:border-[#3F443F] focus-within:ring-2 focus-within:ring-slate-100"
    >
      {value.map((tag, i) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 py-1 pl-2.5 pr-1 text-[12px] text-slate-700"
        >
          {tag}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              remove(i);
            }}
            className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
          >
            <X className="h-3 w-3" strokeWidth={2} />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        value={text}
        list={suggestions?.length ? listId : undefined}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add(text);
          } else if (e.key === "Backspace" && !text && value.length) {
            remove(value.length - 1);
          }
        }}
        onBlur={() => add(text)}
        placeholder={value.length ? "" : placeholder}
        className="min-w-[120px] flex-1 bg-transparent px-1 py-0.5 text-sm text-gray-800 outline-none placeholder:text-gray-400"
      />
      {suggestions?.length ? (
        <datalist id={listId}>
          {suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      ) : null}
    </div>
  );
}

/** Right-side slide-over used for every create / edit form. */
export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end sm:p-3"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, "Helvetica Neue", sans-serif' }}
    >
      <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-[540px] flex-col bg-white text-[#1d1d1f] shadow-[0_20px_60px_rgba(0,0,0,0.18)] sm:rounded-[22px]">
        <div className="flex items-center justify-between px-6 pb-3 pt-5">
          <h2 className="text-[21px] font-semibold tracking-[-0.015em]">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] text-[#6e6e73] hover:bg-[#e8e8ed] hover:text-[#1d1d1f]"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 pb-6 pt-2">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-black/[0.06] px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export { INK };

/** Comma / newline separated text <-> string[] helpers for list fields. */
export const linesToArray = (v: string) =>
  v
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
export const arrayToLines = (a?: string[]) => (a ?? []).join("\n");
