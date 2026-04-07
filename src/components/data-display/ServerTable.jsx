import { useRef, useEffect, useMemo, useState, useCallback } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  ArrowDown, ArrowUp, ChevronsUpDown, Columns3, Download,
  Printer, RefreshCw, SlidersHorizontal,
} from 'lucide-react';
import { ServerFilterBox } from './ServerFilterBox';

const OVERSCAN = 10;
const ROW_HEIGHT = 36;
const SCROLL_THRESHOLD = 30; // rows from bottom before triggering load more

/**
 * ServerTable
 *
 * Infinite-scroll, server-side filtered virtualized table.
 * Pairs with useServerTable() hook for data management.
 *
 * Props:
 *   columns              {Array}    - column defs: { key, header, width?, align?, total?, render?, sortable?, filterable? }
 *   data                 {Array}    - accumulated rows from useServerTable
 *   loading              {boolean}  - true on initial load (show skeleton)
 *   loadingMore          {boolean}  - true when loading next page (show bottom indicator)
 *   hasMore              {boolean}  - whether more rows can be loaded
 *   totalCount           {number|null}
 *   onLoadMore           {() => void} - fires when near bottom of scroll
 *   onSort               {(key, dir) => void} - server sort callback
 *   onFiltersChange      {(filters: object) => void} - full filters object callback
 *   filterOptionsQuery   {DocumentNode} - GQL query for ServerFilterBox options
 *   filterQueryVariables {object}   - extra vars for filter options query
 *   selectable           {boolean}
 *   onRowClick           {(row) => void}
 *   onRowDoubleClick     {(row) => void}
 *   toolbar              {ReactNode} - ADD/EDIT/DELETE buttons
 *   emptyMessage         {string}
 *   bodyHeight           {number}   - pixel height of table body (default: 520)
 *   columnKey            {string}   - when set, shows Manage Columns button
 *   onManageColumns      {() => void} - opens ColumnManagerPanel
 *   rowKey               {string}   - unique id field (default: '_id')
 *   className            {string}
 */
export function ServerTable({
  columns = [],
  data = [],
  loading = false,
  loadingMore = false,
  hasMore = true,
  totalCount = null,
  onLoadMore,
  onSort,
  onFiltersChange,
  filterOptionsQuery,
  filterQueryVariables = {},
  selectable = true,
  onRowClick,
  onRowDoubleClick,
  toolbar,
  emptyMessage = 'No records found.',
  bodyHeight = 520,
  columnKey,
  onManageColumns,
  rowKey = '_id',
  className = '',
}) {
  const scrollRef = useRef(null);
  const [selectedRowKey, setSelectedRowKey] = useState(null);
  const [hiddenCols, setHiddenCols] = useState({});
  const [showColPicker, setShowColPicker] = useState(false);
  // activeFilters: { fieldKey: string[] }
  const [activeFilters, setActiveFilters] = useState({});
  // sort state (visual only — actual sort via onSort callback)
  const [sortState, setSortState] = useState([]);

  // ── Column visibility ──────────────────────────────────────────────
  const visibleColumns = useMemo(
    () => columns.filter((c) => !hiddenCols[c.key]),
    [columns, hiddenCols]
  );

  // ── TanStack table ─────────────────────────────────────────────────
  const tanColumns = useMemo(
    () =>
      visibleColumns.map((col) => ({
        id: col.key,
        accessorFn: (row) => row[col.key],
        header: col.header,
        cell: (info) =>
          col.render ? col.render(info.getValue(), info.row.original) : (info.getValue() ?? '-'),
        enableSorting: col.sortable !== false && Boolean(onSort),
        meta: {
          width: col.width || 160,
          align: col.align || 'left',
          total: col.total,
          format: col.format,
        },
      })),
    [visibleColumns, onSort]
  );

  const table = useReactTable({
    data,
    columns: tanColumns,
    state: { sorting: sortState },
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sortState) : updater;
      setSortState(next);
      if (next.length > 0 && onSort) {
        onSort(next[0].id, next[0].desc ? 'desc' : 'asc');
      } else if (onSort) {
        onSort(null, 'asc');
      }
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualSorting: Boolean(onSort),
  });

  const rows = table.getRowModel().rows;

  // ── Virtualizer ────────────────────────────────────────────────────
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: OVERSCAN,
  });

  const virtualRows = virtualizer.getVirtualItems();
  const totalHeight = virtualizer.getTotalSize();

  // ── Infinite scroll trigger ────────────────────────────────────────
  useEffect(() => {
    if (!onLoadMore || !hasMore || loadingMore) return;
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      const rowsFromBottom = (scrollHeight - scrollTop - clientHeight) / ROW_HEIGHT;
      if (rowsFromBottom < SCROLL_THRESHOLD) onLoadMore();
    };
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [onLoadMore, hasMore, loadingMore]);

  // ── Filter helpers ─────────────────────────────────────────────────
  const handleFilterApply = useCallback((field, values) => {
    const next = { ...activeFilters, [field]: values };
    if (values.length === 0) delete next[field];
    setActiveFilters(next);
    onFiltersChange?.(next);
  }, [activeFilters, onFiltersChange]);

  const handleFilterClear = useCallback((field) => {
    const next = { ...activeFilters };
    delete next[field];
    setActiveFilters(next);
    onFiltersChange?.(next);
  }, [activeFilters, onFiltersChange]);

  // ── Footer totals ──────────────────────────────────────────────────
  const footerTotals = useMemo(() => {
    const totals = {};
    visibleColumns.forEach((col) => {
      if (!col.total) return;
      if (col.total === 'count') {
        totals[col.key] = data.length;
      } else {
        totals[col.key] = data.reduce((sum, row) => {
          const n = Number(String(row[col.key] ?? '').replace(/,/g, ''));
          return sum + (Number.isFinite(n) ? n : 0);
        }, 0);
      }
    });
    return totals;
  }, [data, visibleColumns]);

  const hasFooter = Object.keys(footerTotals).length > 0;

  const formatTotal = (col, value) => {
    if (col.format === 'currency') {
      return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    if (col.format === 'decimal') {
      return value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return value.toLocaleString('en-IN');
  };

  const handleRowClick = (row) => {
    if (selectable) setSelectedRowKey(row.original[rowKey]);
    onRowClick?.(row.original);
  };

  // ── Render ─────────────────────────────────────────────────────────
  return (
    <div className={`flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden ${className}`}>
      {/* ── Toolbar ── */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-100 bg-slate-50/60 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap flex-1">
          {toolbar}
        </div>
        <div className="flex items-center gap-1 ml-auto">
          {totalCount !== null && (
            <span className="text-xs text-slate-500 mr-2">
              {data.length.toLocaleString('en-IN')}
              {totalCount > data.length && ` / ${totalCount.toLocaleString('en-IN')}`} records
            </span>
          )}
          {/* Manage Columns */}
          {(columnKey || onManageColumns) && (
            <ToolBtn title="Manage Columns" onClick={onManageColumns}>
              <SlidersHorizontal size={13} />
            </ToolBtn>
          )}
          {/* Column visibility picker */}
          <div className="relative">
            <ToolBtn title="Show/Hide Columns" onClick={() => setShowColPicker((s) => !s)}>
              <Columns3 size={13} />
            </ToolBtn>
            {showColPicker && (
              <ColPicker
                columns={columns}
                hiddenCols={hiddenCols}
                onChange={setHiddenCols}
                onClose={() => setShowColPicker(false)}
              />
            )}
          </div>
          <ToolBtn title="Print"><Printer size={13} /></ToolBtn>
          <ToolBtn title="Export Excel"><Download size={13} /></ToolBtn>
        </div>
      </div>

      {/* ── Filter bar (shown when filterOptionsQuery is provided) ── */}
      {filterOptionsQuery && visibleColumns.some((c) => c.filterable !== false) && (
        <div className="flex items-center gap-2 px-3 py-1.5 border-b border-slate-100 bg-white flex-wrap">
          <span className="text-[11px] text-slate-400 font-medium">Filters:</span>
          {visibleColumns
            .filter((col) => col.filterable !== false)
            .map((col) => (
              <ServerFilterBox
                key={col.key}
                field={col.key}
                label={col.header}
                activeFilters={activeFilters}
                value={activeFilters[col.key] || []}
                onApply={(values) => handleFilterApply(col.key, values)}
                onClear={() => handleFilterClear(col.key)}
                filterOptionsQuery={filterOptionsQuery}
                filterQueryVariables={filterQueryVariables}
              />
            ))}
          {Object.keys(activeFilters).length > 0 && (
            <button
              onClick={() => { setActiveFilters({}); onFiltersChange?.({}); }}
              className="text-[11px] text-red-500 hover:text-red-700 underline ml-1"
            >
              Clear all
            </button>
          )}
        </div>
      )}

      {/* ── Table header ── */}
      <div className="overflow-x-auto">
        <div style={{ minWidth: visibleColumns.reduce((w, c) => w + (c.width || 160), 0) }}>
          {/* Header row */}
          <div className="flex bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
            {table.getHeaderGroups()[0]?.headers.map((header) => {
              const col = visibleColumns.find((c) => c.key === header.id);
              const isSorted = sortState[0]?.id === header.id;
              const isDesc = sortState[0]?.desc;
              return (
                <div
                  key={header.id}
                  style={{ width: col?.width || 160, minWidth: col?.width || 80 }}
                  onClick={() => col?.sortable !== false && onSort && header.column.toggleSorting()}
                  className={`flex items-center gap-1 px-3 py-2.5 text-xs font-semibold text-slate-600 select-none ${
                    col?.align === 'right' ? 'flex-row-reverse' : ''
                  } ${col?.sortable !== false && onSort ? 'cursor-pointer hover:bg-slate-100' : ''}`}
                >
                  <span className="truncate">{flexRender(header.column.columnDef.header, header.getContext())}</span>
                  {col?.sortable !== false && onSort && (
                    isSorted
                      ? isDesc ? <ArrowDown size={11} className="text-primary-500 flex-shrink-0" />
                               : <ArrowUp size={11} className="text-primary-500 flex-shrink-0" />
                      : <ChevronsUpDown size={11} className="text-slate-400 opacity-50 flex-shrink-0" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Virtualized body */}
          <div
            ref={scrollRef}
            style={{ height: bodyHeight, overflowY: 'auto', overflowX: 'hidden' }}
            className="scrollbar-thin"
          >
            {/* Loading skeleton */}
            {loading && (
              <div>
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="flex border-b border-slate-100" style={{ height: ROW_HEIGHT }}>
                    {visibleColumns.map((col) => (
                      <div key={col.key} style={{ width: col.width || 160 }} className="px-3 flex items-center">
                        <div className="h-3 bg-slate-200 rounded animate-pulse" style={{ width: `${40 + (i * 7 + col.key.length * 3) % 50}%` }} />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* Empty state */}
            {!loading && rows.length === 0 && (
              <div className="flex items-center justify-center text-xs text-slate-400" style={{ height: bodyHeight }}>
                {emptyMessage}
              </div>
            )}

            {/* Virtual rows */}
            {!loading && rows.length > 0 && (
              <div style={{ height: totalHeight, position: 'relative' }}>
                {virtualRows.map((vRow) => {
                  const row = rows[vRow.index];
                  const isSelected = selectable && selectedRowKey === row.original[rowKey];
                  return (
                    <div
                      key={row.id}
                      data-index={vRow.index}
                      ref={virtualizer.measureElement}
                      style={{ position: 'absolute', top: vRow.start, left: 0, right: 0 }}
                      onClick={() => handleRowClick(row)}
                      onDoubleClick={() => onRowDoubleClick?.(row.original)}
                      className={`flex border-b border-slate-100 transition-colors cursor-pointer ${
                        isSelected ? 'bg-primary-50 ring-1 ring-inset ring-primary-200' : 'hover:bg-slate-50'
                      }`}
                    >
                      {row.getVisibleCells().map((cell) => {
                        const col = visibleColumns.find((c) => c.key === cell.column.id);
                        return (
                          <div
                            key={cell.id}
                            style={{ width: col?.width || 160, minWidth: col?.width || 80 }}
                            className={`flex items-center px-3 text-xs text-slate-700 overflow-hidden ${
                              col?.align === 'right' ? 'justify-end' : col?.align === 'center' ? 'justify-center' : ''
                            }`}
                          >
                            <span className="truncate">
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Load more indicator */}
            {loadingMore && (
              <div className="flex items-center justify-center gap-2 py-3 text-xs text-slate-500">
                <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 border-t-primary-500 animate-spin" />
                Loading more…
              </div>
            )}
            {!loadingMore && !hasMore && data.length > 0 && (
              <div className="flex items-center justify-center py-2 text-[11px] text-slate-400">
                All {data.length.toLocaleString('en-IN')} records loaded
              </div>
            )}
          </div>

          {/* Footer totals */}
          {hasFooter && !loading && data.length > 0 && (
            <div className="flex border-t-2 border-slate-300 bg-slate-50">
              {visibleColumns.map((col) => (
                <div
                  key={col.key}
                  style={{ width: col.width || 160, minWidth: col.width || 80 }}
                  className={`px-3 py-2 text-xs font-bold text-slate-800 ${
                    footerTotals[col.key] !== undefined ? 'text-right' : ''
                  }`}
                >
                  {footerTotals[col.key] !== undefined
                    ? formatTotal(col, footerTotals[col.key])
                    : col.key === visibleColumns[0].key ? 'Totals' : ''}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Helper sub-components ───────────────────────────────────────────

function ToolBtn({ title, onClick, children }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="w-7 h-7 flex items-center justify-center rounded border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
    >
      {children}
    </button>
  );
}

function ColPicker({ columns, hiddenCols, onChange, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute right-0 top-8 z-50 bg-white border border-slate-200 rounded-xl shadow-xl p-3 w-48 flex flex-col gap-1"
    >
      <p className="text-[11px] font-semibold text-slate-500 mb-1">Show / Hide Columns</p>
      {columns.map((col) => (
        <label key={col.key} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 rounded px-1.5 py-1">
          <input
            type="checkbox"
            checked={!hiddenCols[col.key]}
            onChange={(e) => onChange((prev) => ({ ...prev, [col.key]: !e.target.checked }))}
            className="h-3 w-3 accent-primary-600"
          />
          <span className="text-xs text-slate-700 truncate">{col.header}</span>
        </label>
      ))}
    </div>
  );
}
