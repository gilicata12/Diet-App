import type { ReactNode } from "react";

export function CardSection({
  title,
  helper,
  children,
  className = "",
}: {
  title: string;
  helper?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow)] ${className}`}>
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {helper ? <p className="mt-1 text-sm text-slate-500">{helper}</p> : null}
      </div>
      {children}
    </section>
  );
}
