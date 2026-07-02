import type { LucideIcon } from 'lucide-react';

interface SummaryCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: 'navy' | 'accent' | 'emerald' | 'amber';
  hint?: string;
}

const ACCENT_STYLES: Record<NonNullable<SummaryCardProps['accent']>, string> = {
  navy: 'bg-navy-50 text-navy-700 dark:bg-navy-800 dark:text-navy-200',
  accent: 'bg-accent-50 text-accent-600 dark:bg-accent-900/30 dark:text-accent-300',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300',
};

/** Compact KPI card used across the top of the dashboard. */
export function SummaryCard({ label, value, icon: Icon, accent = 'navy', hint }: SummaryCardProps) {
  return (
    <div className="card flex items-start gap-4">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${ACCENT_STYLES[accent]}`}>
        <Icon size={20} />
      </span>
      <div>
        <p className="text-sm text-navy-500 dark:text-navy-300">{label}</p>
        <p className="mt-0.5 text-2xl font-semibold text-navy-900 dark:text-white">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-navy-400">{hint}</p>}
      </div>
    </div>
  );
}
