import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, Search, X } from 'lucide-react';
import { PaginationBar } from './PaginationBar';

/**
 * SimpleTable
 *
 * Lightweight table for small datasets (< 200 rows).
 * No virtualization, no complex filters — just a plain HTML table
 * with sorting, global search, and client-side pagination.
 *
 * Props:
 *   columns      {Array}    - [{ key, header, width?, align?, render?, sortable? }]
 *   data         {Array}    - flat array of row objects
 *   loading      {boolean}
 *   error        {string|null}
 *   defaultLimit {number}   - default page size (default: 25)
 *   searchable   {boolean}  - show global search bar (default: true)
 *   selectable   {boolean}  - enable row click highlight (default: true)
 *   onRowClick   {function} - (row) => void
 *   onRowDoubleClick {function} - (row) => void
 *   toolbar      {ReactNode} - slot for ADD/EDIT/DELETE buttons above table
 *   emptyMessage {string}
 *   className    {string}
 *   rowKey       {string}   - unique key field name (default: '_id')
 */
export function SimpleTable({
  columns = [],
  data = [],
  loading = false,
  error = null,
  defaultLimit = 25,
  searchable = true,
  selectable = true,
  onRowClick,
  onRowDoubleClick,
  toolbar,
  emptyMessage = 'No records found.',
  className = '',
  rowKey = '_id',
}) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ key: null, dir: 'asc' });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(defaultLimit);
  const [selectedRowKey, setSelectedRowKey] = useState(null);

  // ── Global search filter ──────────────────────────────────────────
  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((row) =>
      Object.values(row).some((v) =>
        v !== null && v !== undefined && String(v).toLowerCase().includes(q)
      )
    );
  }, [data, search]);

  // ── Client-side sort ──────────────────────────────────────────────
  const sorted = useMemo(() => {
    if (!sort.key) return filtered;
    return [...filtered].sort((a, b) => {
      const va = a[sort.key] ?? '';
      const vb = b[sort.key] ?? '';
      const cmp =
        typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb), 'en', { numeric: true });
      return sort.dir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sort]);

  // ── Pagination ────────────────────────────────────────────────────
  const totalCount = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const paginated = sorted.slice((page - 1) * limit, page * limit);

  const goToPage = (n) => setPage(Math.min(Math.max(1, n), totalPages));
  const handleSetLimit = (n) => { setLimit(n); setPage(1); };
  const handleSearch = (e) => { setSearch(e.target.value); setPage(1); };

  // ── Sort toggle ───────────────────────────────────────────────────
  const toggleSort = (key) => {
    setSort((prev) => ({
      key,
      dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  };

  const SortIcon = ({ colKey }) => {
    if (sort.key !== colKey) return <ChevronsUpDown size={11} className="text-slate-400 opacity-50" />;
    return sort.dir === 'asc'
      ? <ChevronUp size={11} className="text-primary-500" />
      : <ChevronDown size={11} className="text-primary-500" />;
  };

  const handleRowClick = (row) => {
    if (selectable) setSelectedRowKey(row[rowKey]);
    onRowClick?.(row);
  };

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div className={`flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden ${className}`}>
      {/* Toolbar */}
      {(toolbar || searchable) && (
        <div className="flex items-center justify-between gap-3 px-3 py-2.5 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-2 flex-wrap">
            {toolbar}
          </div>
          {searchable && (
            <div className="relative flex-shrink-0">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={handleSearch}
                placeholder="Search..."
                className="h-8 pl-8 pr-7 w-52 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-200 placeholder-slate-400"
              />
              {search && (
                <button
                  onClick={() => { setSearch(''); setPage(1); }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="px-4 py-3 bg-red-50 border-b border-red-100 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Table wrapper */}
      <div className="overflow-auto flex-1">
        <table className="w-full text-xs border-collapse min-w-max">
          <thead className="bg-slate-50 sticky top-0 z-10">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{ width: col.width, minWidth: col.width || 80 }}
                  onClick={() => col.sortable !== false && toggleSort(col.key)}
                  className={`px-3 py-2.5 text-left font-semibold text-slate-600 border-b border-slate-200 whitespace-nowrap ${
                    col.sortable !== false ? 'cursor-pointer select-none hover:bg-slate-100' : ''
                  } ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                >
                  <div className={`flex items-center gap-1 ${col.align === 'right' ? 'flex-row-reverse' : ''}`}>
                    {col.header}
                    {col.sortable !== false && <SortIcon colKey={col.key} />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {/* Loading skeleton */}
            {loading && (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-slate-100">
                  {columns.map((col) => (
                    <td key={col.key} className="px-3 py-2.5">
                      <div className="h-3.5 bg-slate-200 rounded animate-pulse" style={{ width: `${50 + Math.random() * 40}%` }} />
                    </td>
                  ))}
                </tr>
              ))
            )}

            {/* Empty state */}
            {!loading && paginated.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-slate-400 text-xs">
                  {search ? `No results for "${search}"` : emptyMessage}
                </td>
              </tr>
            )}

            {/* Data rows */}
            {!loading && paginated.map((row) => {
              const key = row[rowKey] || JSON.stringify(row);
              const isSelected = selectable && selectedRowKey === row[rowKey];
              return (
                <tr
                  key={key}
                  onClick={() => handleRowClick(row)}
                  onDoubleClick={() => onRowDoubleClick?.(row)}
                  className={`border-b border-slate-100 transition-colors ${
                    isSelected
                      ? 'bg-primary-50 ring-1 ring-inset ring-primary-200'
                      : 'hover:bg-slate-50 cursor-pointer'
                  }`}
                >
                  {columns.map((col) => {
                    const value = row[col.key];
                    return (
                      <td
                        key={col.key}
                        className={`px-3 py-2.5 text-slate-700 ${
                          col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                        }`}
                      >
                        {col.render ? col.render(value, row) : (value ?? '-')}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && totalCount > 0 && (
        <PaginationBar
          page={page}
          limit={limit}
          totalCount={totalCount}
          totalPages={totalPages}
          hasNextPage={page < totalPages}
          hasPreviousPage={page > 1}
          goToPage={goToPage}
          setLimit={handleSetLimit}
        />
      )}
    </div>
  );
}
