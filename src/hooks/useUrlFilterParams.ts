'use client';

import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { useCallback } from 'react';

export function useUrlFilterParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const getParam = useCallback(
    (key: string, defaultValue: string = ''): string => {
      const val = searchParams.get(key);
      return val !== null ? val : defaultValue;
    },
    [searchParams]
  );

  const getNumberParam = useCallback(
    (key: string, defaultValue: number = 1): number => {
      const val = searchParams.get(key);
      if (!val) return defaultValue;
      const num = parseInt(val, 10);
      return isNaN(num) ? defaultValue : num;
    },
    [searchParams]
  );

  const updateUrlParams = useCallback(
    (
      updates: Record<string, string | number | undefined | null>,
      options: { resetPage?: boolean; mode?: 'replace' | 'push' } = { resetPage: true, mode: 'replace' }
    ) => {
      const params = new URLSearchParams(searchParams.toString());

      // If resetPage is requested and page wasn't explicitly provided, reset page to 1
      if (options.resetPage && !('page' in updates)) {
        params.delete('page');
      }

      for (const [key, value] of Object.entries(updates)) {
        if (
          value === undefined ||
          value === null ||
          value === '' ||
          value === 'all' ||
          (key === 'page' && (value === 1 || value === '1'))
        ) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      }

      const queryString = params.toString();
      const newUrl = queryString ? `${pathname}?${queryString}` : pathname;

      if (options.mode === 'push') {
        router.push(newUrl, { scroll: false });
      } else {
        router.replace(newUrl, { scroll: false });
      }
    },
    [router, pathname, searchParams]
  );

  return {
    searchParams,
    getParam,
    getNumberParam,
    updateUrlParams,
  };
}
