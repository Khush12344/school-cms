import type { ReactNode } from "react";

export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {intro ? <p className="mt-2 max-w-2xl text-slate-200">{intro}</p> : null}
        {children}
      </div>
    </div>
  );
}

export function SectionTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="flex items-center gap-3 text-xl font-bold text-navy sm:text-2xl">
      <span aria-hidden="true" className="h-6 w-1.5 rounded bg-gold" />
      {children}
    </h2>
  );
}
