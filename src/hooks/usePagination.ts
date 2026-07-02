import { useMemo, useState } from 'react';

interface UsePaginationResult<T> {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  pageItems: T[];
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  goNext: () => void;
  goPrev: () => void;
}

/**
 * Provides "server-like" pagination over an in-memory array.
 *
 * Design note: rather than resetting `page` to 1 inside a `useEffect`
 * whenever `items.length` changes (which causes an extra render pass and
 * trips the `react-hooks/set-state-in-effect` rule), the current page is
 * simply clamped to `[1, totalPages]` directly during render. This is a
 * pure derivation — no setState call is needed — and it guarantees callers
 * never see an out-of-range, empty page after a search/filter/delete
 * shrinks the result set.
 */
export function usePagination<T>(items: T[], initialPageSize = 10): UsePaginationResult<T> {
  const [requestedPage, setRequestedPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);

  const pageItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  return {
    page,
    pageSize,
    totalItems,
    totalPages,
    pageItems,
    setPage: (p) => setRequestedPage(p),
    setPageSize: (size) => {
      setPageSize(size);
      setRequestedPage(1);
    },
    goNext: () => setRequestedPage((p) => Math.min(p + 1, totalPages)),
    goPrev: () => setRequestedPage((p) => Math.max(p - 1, 1)),
  };
}
