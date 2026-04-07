import { useState, useCallback, useRef } from 'react';
import { useQuery } from '@apollo/client/react';

/**
 * useServerTable
 *
 * Manages state for ServerTable: infinite scroll, server-side filters, sort.
 *
 * Strategy:
 * - Uses Apollo `useQuery` with `skip` + `variables` to control fetching
 * - Accumulates rows in local state (appended on each page load)
 * - `applyFilters` / `applySort` reset accumulation and re-fetch from page 1
 * - `loadMore` increments the page number to trigger the next fetch
 *
 * @param {object} options
 * @param {DocumentNode} options.query      - static GraphQL query document
 * @param {string}        options.dataKey   - key in response that holds the data array
 *                                           If backend wraps in { data, totalCount },
 *                                           set dataKey to the outer key and dataArrayKey
 *                                           to 'data'. Otherwise dataKey holds the array.
 * @param {string}        [options.dataArrayKey]  - inner key for array when response is wrapped
 * @param {string}        [options.totalCountKey] - inner key for totalCount
 * @param {object}        options.variables  - base variables (date range, Voucher_Type, etc.)
 *                                            These are merged with pagination/filter/sort vars.
 * @param {number}        [options.pageSize] - rows per page (default: 50)
 *
 * @returns {{
 *   rows, loading, loadingMore, hasMore, totalCount,
 *   filters, sort,
 *   loadMore, applyFilters, applySort, refetch
 * }}
 */
export function useServerTable({
  query,
  dataKey,
  dataArrayKey = null,
  totalCountKey = 'totalCount',
  variables: baseVariables = {},
  pageSize = 50,
}) {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [filters, setFiltersState] = useState({});
  const [sort, setSortState] = useState({ key: null, dir: 'asc' });
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(null);

  // Track whether this is the first load or a "load more" call
  const isInitialLoad = useRef(true);

  const mergedVariables = {
    ...baseVariables,
    page,
    limit: pageSize,
    filters: Object.keys(filters).length > 0 ? filters : undefined,
    sortKey: sort.key || undefined,
    sortDir: sort.key ? sort.dir : undefined,
  };

  const { loading, fetchMore, refetch: apolloRefetch } = useQuery(query, {
    variables: mergedVariables,
    fetchPolicy: 'network-only',
    notifyOnNetworkStatusChange: true,
    onCompleted: (data) => {
      const rawResult = data?.[dataKey];
      let newRows = [];
      let count = null;

      if (dataArrayKey) {
        // Wrapped response: { data: [...], totalCount: N }
        newRows = rawResult?.[dataArrayKey] ?? [];
        count = rawResult?.[totalCountKey] ?? null;
      } else {
        // Plain array response
        newRows = Array.isArray(rawResult) ? rawResult : [];
      }

      if (isInitialLoad.current) {
        setRows(newRows);
        isInitialLoad.current = false;
      } else {
        setRows((prev) => [...prev, ...newRows]);
      }

      if (count !== null) setTotalCount(count);
      setHasMore(newRows.length >= pageSize);
    },
  });

  // ── Load more (infinite scroll) ────────────────────────────────────
  const loadMore = useCallback(() => {
    if (loading || !hasMore) return;
    isInitialLoad.current = false;
    setPage((prev) => prev + 1);
  }, [loading, hasMore]);

  // ── Apply filters — reset rows and re-fetch from page 1 ────────────
  const applyFilters = useCallback((newFilters) => {
    isInitialLoad.current = true;
    setRows([]);
    setPage(1);
    setHasMore(true);
    setTotalCount(null);
    setFiltersState(newFilters);
  }, []);

  // ── Apply sort — reset rows and re-fetch from page 1 ──────────────
  const applySort = useCallback((key, dir) => {
    isInitialLoad.current = true;
    setRows([]);
    setPage(1);
    setHasMore(true);
    setTotalCount(null);
    setSortState({ key, dir });
  }, []);

  // ── Manual refetch (after mutation, etc.) ─────────────────────────
  const refetch = useCallback(() => {
    isInitialLoad.current = true;
    setRows([]);
    setPage(1);
    setHasMore(true);
    setTotalCount(null);
    apolloRefetch();
  }, [apolloRefetch]);

  const isInitialLoading = loading && rows.length === 0;
  const loadingMore = loading && rows.length > 0;

  return {
    rows,
    loading: isInitialLoading,
    loadingMore,
    hasMore,
    totalCount,
    filters,
    sort,
    loadMore,
    applyFilters,
    applySort,
    refetch,
  };
}
