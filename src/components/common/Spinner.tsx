import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  label?: string;
  fullHeight?: boolean;
}

/** Centered loading indicator shown while async data is fetched. */
export function Spinner({ label = 'Loading…', fullHeight = false }: SpinnerProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 text-navy-400 ${
        fullHeight ? 'min-h-[40vh]' : 'py-12'
      }`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="animate-spin" size={28} />
      <span className="text-sm">{label}</span>
    </div>
  );
}
