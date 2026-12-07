import { useEffect, useMemo, useState } from 'react';

export type StatusFilter = 'all' | 'published' | 'draft';

function useDebounced<T>(value: T, delay = 1000) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

/** بيمسك حالة الفلاتر في الـ UI ويطلّع الـ params اللي بتتبعت للباك */
export function useBookQueryParams(limit = 100) {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');

  // debounce للحقول النصية عشان مايبعتش request مع كل حرف
  const debouncedSearch = useDebounced(search.trim());
  const debouncedType = useDebounced(type.trim());

  // عدّل أسماء الـ keys دي حسب اللي الباك مستنيه
  const params = useMemo(
    () => ({
      page: 1,
      limit,
      search: debouncedSearch || undefined,
      type: debouncedType || undefined,
      is_publish: status === 'all' ? undefined : status === 'published',
    }),
    [limit, debouncedSearch, debouncedType, status],
  );

  const hasActiveFilters = Boolean(debouncedSearch || debouncedType || status !== 'all');

  return { search, setSearch, type, setType, status, setStatus, params, hasActiveFilters };
}
