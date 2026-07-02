interface StateDistributionProps {
  data: { state: string; count: number }[];
}

/**
 * Simple horizontal bar visualisation of doctor counts per state.
 * Built with plain divs/Tailwind to avoid an extra charting dependency
 * for a single summary widget.
 */
export function StateDistribution({ data }: StateDistributionProps) {
  const max = Math.max(...data.map((d) => d.count), 1);

  if (data.length === 0) {
    return <p className="text-sm text-navy-400">No data available yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {data.map(({ state, count }) => (
        <li key={state}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="text-navy-700 dark:text-navy-200">{state}</span>
            <span className="font-medium text-navy-900 dark:text-white">{count}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-navy-100 dark:bg-navy-800">
            <div
              className="h-full rounded-full bg-accent-500"
              style={{ width: `${(count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
