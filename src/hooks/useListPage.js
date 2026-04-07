import { useState, useMemo, useCallback } from 'react';
import { useQuery } from '@apollo/client/react';
import { buildColumnDefs } from '../lib/columnConfig';

/**
 * useListPage
 *
 * Standard hook for list pages with optional column config.
 * Fires TWO parallel useQuery calls when columnKey is provided:
 *   1. Column config (cache-first — rarely changes)
 *   2. List data (cache-and-network)
 *
 * When columnKey is NOT provided, caller supplies `staticColumns` directly
 * and only the data query is fired.
 *
 * @param {object} options
 * @param {DocumentNode}  options.queryDoc        - GraphQL query document for list data
 * @param {string}        options.dataKey         - Top-level key in response holding the array
 *                                                  (or wrapped object if dataArrayKey is set)
 * @param {string}        [options.dataArrayKey]  - Inner key when response is { data:[], totalCount }
 * @param {string}        [options.totalCountKey] - Inner key for total count (default: 'totalCount')
 * @param {object}        options.variables        - Query variables (memoize in calling component!)
 * @param {DocumentNode}  [options.columnQuery]   - GraphQL query for column config
 *                                                  (required when columnKey is set)
 * @param {string}        [options.columnKey]     - Table_Key for user column config.
 *                                                  When set, columnQuery is fired in parallel.
 * @param {object}        [options.columnQueryVariables] - Variables for column config query
 *                                                  (e.g. { Table_Key, User_ID })
 * @param {string}        [options.columnDataKey] - Top-level key in column config response
 *                                                  (default: 'GetUserTableColumnManagementWithUserId_Page_ID')
 * @param {Array}         [options.staticColumns] - Use when columnKey is NOT set.
 *                                                  Passed through directly as columns output.
 * @param {object}        [options.renderOverrides] - { Field_Name: (value, row) => ReactNode }
 * @param {object}        [options.widthOverrides]  - { Field_Name: pixelWidth }
 * @param {number}        [options.defaultLimit]    - Default page size (default: 50)
 *
 * @returns {{
 *   data: Array,
 *   columns: Array,
 *   loading: boolean,
 *   columnsLoading: boolean,
 *   error: string|null,
 *   totalCount: number|null,
 *   pagination: {
 *     page, limit, totalPages, hasNextPage, hasPreviousPage,
 *     goToPage, setLimit
 *   },
 *   refetch: () => void,
 *   refetchColumns: () => void,
 * }}
 */
export function useListPage({
  queryDoc,
  dataKey,
  dataArrayKey = null,
  totalCountKey = 'totalCount',
  variables = {},
  columnQuery = null,
  columnKey = null,
  columnQueryVariables = {},
  columnDataKey = 'GetUserTableColumnManagementWithUserId_Page_ID',
  staticColumns = [],
  renderOverrides = {},
  widthOverrides = {},
  defaultLimit = 50,
}) {
  const [page, setPage] = useState(1);
  const [limit, setLimitState] = useState(defaultLimit);

  // ── Pagination variables merged with caller variables ──────────────
  const mergedVariables = useMemo(
    () => ({ ...variables, page, limit }),
    [variables, page, limit]
  );

  // ── Data query ─────────────────────────────────────────────────────
  const {
    data: queryData,
    loading: dataLoading,
    error: dataError,
    refetch: refetchData,
  } = useQuery(queryDoc, {
    variables: mergedVariables,
    fetchPolicy: 'cache-and-network',
    skip: !queryDoc,
  });

  // ── Column config query (parallel, cache-first) ────────────────────
  const {
    data: columnData,
    loading: columnsLoading,
    refetch: refetchColumns,
  } = useQuery(columnQuery, {
    variables: columnQueryVariables,
    fetchPolicy: 'cache-first',
    skip: !columnKey || !columnQuery,
  });

  // ── Derive rows + totalCount from query response ───────────────────
  const { rows, totalCount } = useMemo(() => {
    const rawResult = queryData?.[dataKey];
    if (!rawResult) return { rows: [], totalCount: null };

    if (dataArrayKey) {
      return {
        rows: rawResult[dataArrayKey] ?? [],
        totalCount: rawResult[totalCountKey] ?? null,
      };
    }

    return {
      rows: Array.isArray(rawResult) ? rawResult : [],
      totalCount: null,
    };
  }, [queryData, dataKey, dataArrayKey, totalCountKey]);

  // ── Build column defs ──────────────────────────────────────────────
  const columns = useMemo(() => {
    // If columnKey is set, build from backend config
    if (columnKey && columnData) {
      const configItems = columnData[columnDataKey];
      if (Array.isArray(configItems) && configItems.length > 0) {
        return buildColumnDefs(configItems, renderOverrides, widthOverrides);
      }
    }
    // Fall back to static columns
    return staticColumns;
  }, [columnKey, columnData, columnDataKey, staticColumns, renderOverrides, widthOverrides]);

  // ── Pagination ─────────────────────────────────────────────────────
  const totalPages = useMemo(() => {
    if (totalCount !== null) return Math.max(1, Math.ceil(totalCount / limit));
    // If no totalCount, estimate from rows + current page
    if (rows.length < limit) return page; // last page
    return page + 1; // may have more
  }, [totalCount, limit, rows.length, page]);

  const goToPage = useCallback(
    (n) => setPage(Math.min(Math.max(1, n), totalPages)),
    [totalPages]
  );

  const setLimit = useCallback((n) => {
    setLimitState(n);
    setPage(1);
  }, []);

  const pagination = {
    page,
    limit,
    totalPages,
    totalCount,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
    goToPage,
    setLimit,
  };

  // ── Error string ───────────────────────────────────────────────────
  const error = dataError ? (dataError.message || 'Failed to load data') : null;

  const loading = dataLoading && rows.length === 0;

  return {
    data: rows,
    columns,
    loading,
    columnsLoading,
    error,
    totalCount,
    pagination,
    refetch: refetchData,
    refetchColumns,
  };
}
