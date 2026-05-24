// Hook that drives "fetch a list on mount, support refresh, surface retry".
// Designed to wrap a Zustand store action so the screen code stays declarative.
//
// The assignment requires loading indicators, empty states, and retry — this
// hook returns all the state needed to render those without each screen
// duplicating the boilerplate.
//
// Usage:
//   const { isLoading, error, refresh, isRefreshing } = useFetchList(
//     () => loadExpenses(userId),
//     [userId]
//   );

import { useEffect, useState, useCallback } from 'react';

export function useFetchList(fetchFn, deps = []) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  // The actual loader. Used both on mount and on manual refresh/retry.
  const load = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) setIsRefreshing(true);
      setError(null);
      try {
        await fetchFn();
      } catch (err) {
        setError(err.message || 'Something went wrong');
      } finally {
        setIsInitialLoading(false);
        setIsRefreshing(false);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    // We intentionally don't include fetchFn in deps — callers usually pass
    // an inline arrow, which would cause an infinite re-fetch loop.
    deps
  );

  // Fetch on mount and whenever deps change.
  useEffect(() => {
    load(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  // Public refresh function for pull-to-refresh and retry buttons.
  const refresh = useCallback(() => load(true), [load]);

  return {
    isLoading: isInitialLoading,
    isRefreshing,
    error,
    refresh,
  };
}