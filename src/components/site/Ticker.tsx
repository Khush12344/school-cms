import { Megaphone } from "lucide-react";

export function Ticker({ text, label }: { text: string; label: string }) {
  return (
    <div className="no-print bg-navy-dark text-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 text-sm">
        <span className="inline-flex shrink-0 items-center gap-1 rounded bg-gold-dark px-2 py-0.5 text-xs font-bold uppercase tracking-wide">
          <Megaphone aria-hidden="true" className="h-3.5 w-3.5" />
          {label}
        </span>
        <div className="ticker-wrap min-w-0 flex-1 overflow-hidden" tabIndex={0} aria-label={text}>
          <p className="ticker-track font-medium">{text}</p>
        </div>
      </div>
    </div>
  );
}
