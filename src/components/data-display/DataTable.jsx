import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getGroupedRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Columns3,
  Download,
  Eye,
  Filter,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';

function toNumber(value) {
  const parsed = Number(String(value ?? '').replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

function defaultFormatTotal(value, meta) {
  if (meta?.format === 'currency') {
    return `Rs. ${value.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  if (meta?.format === 'decimal') {
    return value.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return value.toLocaleString('en-IN');
}

function columnFilterFn(row, columnId, filterValue) {
  if (!filterValue) return true;

  const rawValue = row.getValue(columnId);
  const normalized = String(rawValue ?? '');
  const text = String(filterValue.text ?? '').trim().toLowerCase();
  const selectedValues = Array.isArray(filterValue.values) ? filterValue.values : [];

  if (text && !normalized.toLowerCase().includes(text)) return false;
  if (selectedValues.length > 0 && !selectedValues.includes(normalized)) return false;
  return true;
}

function ColumnFilterPopup({ column, onClose, rect }) {
  const ref = useRef(null);
  const currentFilter = column.getFilterValue() || { text: '', values: [] };
  const [searchText, setSearchText] = useState(currentFilter.text || '');
  const [selectedValues, setSelectedValues] = useState(() => new Set(currentFilter.values || []));

  // Compute fixed position from the triggering button's rect
  const style = useMemo(() => {
    if (!rect) return {};
    const popupWidth = 288; // w-72
    const viewportWidth = window.innerWidth;
    let left = rect.left;
    if (left + popupWidth > viewportWidth - 8) left = viewportWidth - popupWidth - 8;
    return { position: 'fixed', top: rect.bottom + 8, left: Math.max(8, left), zIndex: 9999 };
  }, [rect]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onClose();
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const options = useMemo(() => (
    Array.from(column.getFacetedUniqueValues().entries())
      .map(([value, count]) => ({
        value: String(value ?? ''),
        count,
      }))
      .sort((a, b) => a.value.localeCompare(b.value, undefined, { numeric: true }))
  ), [column]);

  const filteredOptions = options.filter((option) =>
    option.value.toLowerCase().includes(searchText.toLowerCase()),
  );

  const visibleValues = filteredOptions.map((option) => option.value);
  const allVisibleSelected = visibleValues.length > 0 && visibleValues.every((value) => selectedValues.has(value));

  const toggleValue = (value) => {
    setSelectedValues((previous) => {
      const next = new Set(previous);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };

  const toggleAllVisible = () => {
    setSelectedValues((previous) => {
      const next = new Set(previous);
      if (allVisibleSelected) visibleValues.forEach((value) => next.delete(value));
      else visibleValues.forEach((value) => next.add(value));
      return next;
    });
  };

  const clear = () => {
    setSearchText('');
    setSelectedValues(new Set());
    column.setFilterValue(undefined);
    onClose();
  };

  const apply = () => {
    const payload = {
      text: searchText,
      values: Array.from(selectedValues),
    };

    if (!payload.text && payload.values.length === 0) column.setFilterValue(undefined);
    else column.setFilterValue(payload);
    onClose();
  };

  return createPortal(
    <div
      ref={ref}
      className="w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-2xl fade-in"
      style={style}
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{column.columnDef.header}</p>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <X size={14} />
        </button>
      </div>

      <div className="mb-3 flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5">
        <Search size={12} className="text-slate-400" />
        <input
          autoFocus
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Search text"
          className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
        />
      </div>

      <div className="max-h-48 overflow-y-auto rounded-md border border-slate-200">
        <label className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={allVisibleSelected}
            onChange={toggleAllVisible}
            className="h-4 w-4 accent-primary-600"
          />
          select All
        </label>

        {filteredOptions.length > 0 ? (
          filteredOptions.map((option) => (
            <label key={option.value || '__blank'} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={selectedValues.has(option.value)}
                onChange={() => toggleValue(option.value)}
                className="h-4 w-4 accent-primary-600"
              />
              <span className="flex-1">{option.value || '(blank)'}</span>
              <span className="text-slate-400">({option.count})</span>
            </label>
          ))
        ) : (
          <div className="px-3 py-4 text-center text-xs text-slate-400">No values found.</div>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          onClick={clear}
          className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          Clear
        </button>
        <button
          onClick={apply}
          className="rounded-md bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700"
        >
          Filter
        </button>
      </div>
    </div>,
    document.body
  );
}

function SkeletonRows({ columnsCount, count = 8, gridTemplateColumns }) {
  const widths = [42, 58, 76, 64, 48, 72];

  return (
    <div>
      {Array.from({ length: count }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="grid border-b border-slate-100"
          style={{ gridTemplateColumns }}
        >
          {Array.from({ length: columnsCount }).map((__, columnIndex) => (
            <div key={columnIndex} className="px-3 py-3">
              <div className="h-3 rounded skeleton" style={{ width: `${widths[(rowIndex + columnIndex) % widths.length]}%` }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function renderFooterValue(column, rows) {
  const meta = column.columnDef.meta || {};
  const totalMode = meta.total;

  if (!totalMode && !column.columnDef.footer) return null;

  let aggregateValue = null;
  if (totalMode === 'sum') {
    aggregateValue = rows.reduce((sum, row) => sum + toNumber(row.original[column.id]), 0);
  } else if (totalMode === 'count') {
    aggregateValue = rows.length;
  }

  if (typeof column.columnDef.footer === 'function') {
    return column.columnDef.footer({ value: aggregateValue, rows });
  }

  if (column.columnDef.footer) return column.columnDef.footer;
  if (aggregateValue === null) return null;
  return defaultFormatTotal(aggregateValue, meta);
}

export function DataTable({
  columns = [],
  data = [],
  loading = false,
  onView,
  onEdit,
  onDelete,
  selectable = true,
  actions = true,
  toolbar,
  emptyMessage = 'No records found',
  className = '',
  rowClassName,
  onRowClick,
  onRowDoubleClick,
  expandable,
  hiddenColumns: defaultHidden = [],
  bodyHeight = 480,
  virtualized = true,
  // ── Group-by props ────────────────────────────────────────────────
  groupBy = null,              // column key to group rows by
  groupHeaderRender = null,    // (value, leafRows) => ReactNode
  groupCollapsedByDefault = false,
}) {
  const [sorting, setSorting] = useState([]);
  const [columnFilters, setColumnFilters] = useState([]);
  const [rowSelection, setRowSelection] = useState({});
  const [columnVisibility, setColumnVisibility] = useState(() =>
    Object.fromEntries(defaultHidden.map((columnId) => [columnId, false])),
  );
  const [filterOpen, setFilterOpen] = useState(null);
  const [filterButtonRect, setFilterButtonRect] = useState(null);
  const [colPickerOpen, setColPickerOpen] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});
  const colPickerRef = useRef(null);
  const bodyRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (colPickerRef.current && !colPickerRef.current.contains(event.target)) setColPickerOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const tableColumns = useMemo(() => {
    const baseColumns = columns.map((column) => ({
      accessorKey: column.key,
      header: column.header,
      cell: (info) => (
        column.render
          ? column.render(info.getValue(), info.row.original)
          : (info.getValue() ?? '-')
      ),
      enableSorting: column.sortable !== false,
      enableColumnFilter: column.filterable !== false,
      filterFn: columnFilterFn,
      meta: {
        width: column.width || 160,
        align: column.align || column.meta?.align || (column.total || column.meta?.total ? 'right' : 'left'),
        className: column.className || '',
        total: column.total || column.meta?.total,
        format: column.format || column.meta?.format,
      },
      footer: column.footer,
    }));

    if (selectable) {
      baseColumns.unshift({
        id: '__select',
        header: ({ table }) => (
          <input
            type="checkbox"
            checked={table.getIsAllRowsSelected()}
            ref={(element) => {
              if (element) element.indeterminate = table.getIsSomeRowsSelected();
            }}
            onChange={table.getToggleAllRowsSelectedHandler()}
            className="h-3.5 w-3.5 accent-primary-600 cursor-pointer"
          />
        ),
        cell: ({ row }) => (
          <div onClick={(event) => event.stopPropagation()}>
            <input
              type="checkbox"
              checked={row.getIsSelected()}
              onChange={row.getToggleSelectedHandler()}
              className="h-3.5 w-3.5 accent-primary-600 cursor-pointer"
            />
          </div>
        ),
        enableSorting: false,
        enableColumnFilter: false,
        enableHiding: false,
        meta: { width: 42, align: 'center' },
      });
    }

    if (expandable) {
      baseColumns.unshift({
        id: '__expand',
        header: '',
        cell: ({ row }) => (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setExpandedRows((previous) => ({ ...previous, [row.id]: !previous[row.id] }));
            }}
            className="text-slate-400 hover:text-primary-600"
          >
            <ChevronDown size={14} className={`transition-transform ${expandedRows[row.id] ? 'rotate-180' : ''}`} />
          </button>
        ),
        enableSorting: false,
        enableColumnFilter: false,
        enableHiding: false,
        meta: { width: 34, align: 'center' },
      });
    }

    if (actions) {
      baseColumns.push({
        id: '__actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center justify-center gap-1" onClick={(event) => event.stopPropagation()}>
            {onView && (
              <button onClick={() => onView(row.original)} title="View" className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:bg-sky-100 hover:text-sky-600 transition-colors">
                <Eye size={13} />
              </button>
            )}
            {onEdit && (
              <button onClick={() => onEdit(row.original)} title="Edit" className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:bg-amber-100 hover:text-amber-600 transition-colors">
                <Pencil size={13} />
              </button>
            )}
            {onDelete && (
              <button onClick={() => onDelete(row.original)} title="Delete" className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:bg-red-100 hover:text-red-600 transition-colors">
                <Trash2 size={13} />
              </button>
            )}
          </div>
        ),
        enableSorting: false,
        enableColumnFilter: false,
        enableHiding: false,
        meta: { width: 90, align: 'center' },
      });
    }

    return baseColumns;
  }, [actions, columns, expandable, onDelete, onEdit, onView, selectable, expandedRows]);

  // TanStack Table owns this state machine and is the intended source for table instance methods here.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: tableColumns,
    state: {
      sorting,
      columnFilters,
      rowSelection,
      columnVisibility,
      ...(groupBy ? { grouping: [groupBy] } : {}),
    },
    initialState: groupBy ? { expanded: groupCollapsedByDefault ? {} : true } : {},
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    autoResetExpanded: false,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    ...(groupBy ? {
      getGroupedRowModel: getGroupedRowModel(),
      getExpandedRowModel: getExpandedRowModel(),
      groupedColumnMode: false,
    } : {}),
    filterFns: { columnFilterFn },
    getRowId: (row, index) => String(row.id ?? index),
    enableRowSelection: selectable,
  });

  const rows = table.getRowModel().rows;
  const visibleColumns = table.getVisibleLeafColumns();
  const gridTemplateColumns = visibleColumns.map((column) => `${column.columnDef.meta?.width || 160}px`).join(' ');
  const tableMinWidth = visibleColumns.reduce((sum, column) => sum + (column.columnDef.meta?.width || 160), 0);
  const activeFilters = columnFilters.filter((filter) => {
    const value = filter.value;
    return value && (value.text || value.values?.length);
  }).length;
  const selectedRows = table.getSelectedRowModel().rows;
  const canVirtualize = virtualized && !expandable && !groupBy && !loading && rows.length > 12;

  const rowVirtualizer = useVirtualizer({
    count: canVirtualize ? rows.length : 0,
    getScrollElement: () => bodyRef.current,
    estimateSize: () => 42,
    overscan: 12,
  });

  const virtualRows = canVirtualize ? rowVirtualizer.getVirtualItems() : [];
  const totalHeight = canVirtualize ? rowVirtualizer.getTotalSize() : 0;
  const hasFooter = visibleColumns.some((column) => renderFooterValue(column, rows) !== null);

  const renderCellContent = (cell) => {
    const align = cell.column.columnDef.meta?.align;
    return (
      <div className={`px-3 py-2.5 text-xs text-slate-700 whitespace-nowrap overflow-hidden text-ellipsis ${align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'} ${cell.column.columnDef.meta?.className || ''}`}>
        {flexRender(cell.column.columnDef.cell, cell.getContext())}
      </div>
    );
  };

  const renderRow = (row, style = {}) => {
    // ── Group header row ───────────────────────────────────────────
    if (row.getIsGrouped()) {
      const isExpanded = row.getIsExpanded();
      const groupValue = row.groupingValue;
      const leafRows = row.getLeafRows();

      // Compute per-group subtotals for numeric columns
      const subtotals = {};
      visibleColumns.forEach((col) => {
        const meta = col.columnDef.meta || {};
        if (meta.total === 'sum') {
          subtotals[col.id] = leafRows.reduce(
            (sum, r) => sum + toNumber(r.original[col.id]),
            0
          );
        } else if (meta.total === 'count') {
          subtotals[col.id] = leafRows.length;
        }
      });

      return (
        <div
          key={row.id}
          className="grid border-b border-slate-200 bg-slate-100 cursor-pointer select-none hover:bg-slate-200/70 transition-colors"
          style={{ ...style, gridTemplateColumns }}
          onClick={row.getToggleExpandedHandler()}
        >
          {visibleColumns.map((col, colIdx) => {
            const meta = col.columnDef.meta || {};
            const isFirstCol = colIdx === 0;
            const subtotal = subtotals[col.id];
            return (
              <div
                key={col.id}
                className={`px-3 py-2.5 text-xs font-semibold text-slate-700 ${
                  meta.align === 'right' ? 'text-right' : meta.align === 'center' ? 'text-center' : 'text-left'
                }`}
              >
                {isFirstCol ? (
                  <div className="flex items-center gap-2">
                    {isExpanded
                      ? <ChevronDown size={13} className="text-slate-500 flex-shrink-0" />
                      : <ChevronRight size={13} className="text-slate-500 flex-shrink-0" />
                    }
                    {groupHeaderRender
                      ? groupHeaderRender(groupValue, leafRows.map((r) => r.original))
                      : <span>{groupValue ?? '(blank)'} <span className="font-normal text-slate-500">({leafRows.length})</span></span>
                    }
                  </div>
                ) : subtotal !== undefined ? (
                  defaultFormatTotal(subtotal, meta)
                ) : null}
              </div>
            );
          })}
        </div>
      );
    }

    // ── Regular data row ───────────────────────────────────────────
    const selected = row.getIsSelected();
    return (
      <Fragment key={row.id}>
        <div
          onClick={() => onRowClick?.(row.original)}
          onDoubleClick={() => onRowDoubleClick?.(row.original)}
          className={`grid border-b border-slate-100 transition-colors ${selected ? 'bg-primary-50' : 'bg-white hover:bg-slate-50'} ${(onRowClick || onRowDoubleClick) ? 'cursor-pointer' : ''} ${rowClassName?.(row.original) || ''}`}
          style={{ ...style, gridTemplateColumns }}
        >
          {row.getVisibleCells().map((cell) => (
            <div key={cell.id}>
              {renderCellContent(cell)}
            </div>
          ))}
        </div>
        {expandable && expandedRows[row.id] && (
          <div className="border-b border-slate-100 bg-slate-50 px-8 py-3 fade-in">
            {expandable(row.original)}
          </div>
        )}
      </Fragment>
    );
  };

  return (
    <div className={`flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden ${className}`}>
      {toolbar && (
        <div className="px-4 py-2.5 border-b border-slate-200 bg-white flex items-center gap-2 flex-wrap">
          {toolbar}
          <div className="relative ml-auto" ref={colPickerRef}>
            <button
              onClick={() => setColPickerOpen((previous) => !previous)}
              className="flex items-center gap-1.5 rounded border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
            >
              <Columns3 size={13} />
              Columns
              {visibleColumns.length < tableColumns.length && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[10px] text-white">
                  {tableColumns.length - visibleColumns.length}
                </span>
              )}
            </button>
            {colPickerOpen && (
              <div className="absolute right-0 top-full mt-1 w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-lg z-30 fade-in">
                <p className="mb-2 px-1 text-xs font-medium text-slate-700">Toggle Columns</p>
                {table.getAllLeafColumns().filter((column) => column.getCanHide()).map((column) => (
                  <label key={column.id} className="flex items-center gap-2 rounded px-2 py-1.5 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={column.getIsVisible()}
                      onChange={column.getToggleVisibilityHandler()}
                      className="h-3.5 w-3.5 accent-primary-600"
                    />
                    <span className="text-xs text-slate-700">{String(column.columnDef.header)}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {selectedRows.length > 0 && (
        <div className="px-4 py-2 bg-primary-50 border-b border-primary-200 flex items-center gap-3">
          <span className="text-xs font-medium text-primary-700">{selectedRows.length} row{selectedRows.length > 1 ? 's' : ''} selected</span>
          <button onClick={() => table.resetRowSelection()} className="text-xs text-primary-600 hover:underline">Clear</button>
          <div className="ml-auto flex items-center gap-2">
            <button className="flex items-center gap-1 rounded border border-primary-200 bg-white px-2.5 py-1 text-xs text-primary-700 hover:bg-primary-100">
              <Download size={11} /> Export
            </button>
            <button className="flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs text-red-600 hover:bg-red-100">
              <Trash2 size={11} /> Delete
            </button>
          </div>
        </div>
      )}

      <div className="overflow-auto">
        <div style={{ minWidth: tableMinWidth }}>
          <div className="border-b border-slate-200 bg-slate-50">
            {table.getHeaderGroups().map((headerGroup) => (
              <div key={headerGroup.id} className="grid" style={{ gridTemplateColumns }}>
                {headerGroup.headers.map((header) => {
                  const filterValue = header.column.getFilterValue();
                  const align = header.column.columnDef.meta?.align;

                  return (
                    <div
                      key={header.id}
                      className={`px-3 py-3 text-xs font-semibold text-slate-600 ${align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'}`}
                    >
                      {header.isPlaceholder ? null : (
                        <div className={`flex items-center gap-1 ${align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : ''}`}>
                          <span
                            onClick={header.column.getCanSort() ? header.column.getToggleSortingHandler() : undefined}
                            className={header.column.getCanSort() ? 'cursor-pointer hover:text-slate-900' : ''}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                          </span>
                          {header.column.getCanSort() && (
                            <button onClick={header.column.getToggleSortingHandler()} className="text-slate-300 hover:text-slate-500">
                              {header.column.getIsSorted() === 'asc'
                                ? <ArrowUp size={12} className="text-primary-600" />
                                : header.column.getIsSorted() === 'desc'
                                ? <ArrowDown size={12} className="text-primary-600" />
                                : <ArrowUpDown size={12} />
                              }
                            </button>
                          )}
                          {header.column.getCanFilter() && (
                            <button
                              onClick={(e) => {
                                const id = header.column.id;
                                if (filterOpen === id) {
                                  setFilterOpen(null);
                                  setFilterButtonRect(null);
                                } else {
                                  setFilterButtonRect(e.currentTarget.getBoundingClientRect());
                                  setFilterOpen(id);
                                }
                              }}
                              className={`transition-colors ${filterValue ? 'text-primary-600' : 'text-slate-300 hover:text-slate-500'}`}
                            >
                              <Filter size={11} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {loading ? (
            <SkeletonRows columnsCount={visibleColumns.length} gridTemplateColumns={gridTemplateColumns} />
          ) : rows.length === 0 ? (
            <div className="py-12 text-center">
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-300">
                  <Search size={20} />
                </div>
                <p className="text-sm text-slate-400">{activeFilters > 0 ? 'No results match your filters' : emptyMessage}</p>
                {activeFilters > 0 && (
                  <button onClick={() => table.resetColumnFilters()} className="text-xs text-primary-600 hover:underline">Clear all filters</button>
                )}
              </div>
            </div>
          ) : canVirtualize ? (
            <div ref={bodyRef} className="overflow-auto" style={{ maxHeight: bodyHeight }}>
              <div style={{ height: totalHeight, position: 'relative' }}>
                {virtualRows.map((virtualRow) => {
                  const row = rows[virtualRow.index];
                  return renderRow(row, {
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    transform: `translateY(${virtualRow.start}px)`,
                  });
                })}
              </div>
            </div>
          ) : (
            <div className="overflow-auto" style={{ maxHeight: bodyHeight }}>
              {rows.map((row) => renderRow(row))}
            </div>
          )}

          {hasFooter && rows.length > 0 && (
            <div className="border-t border-slate-200 bg-slate-50">
              {table.getFooterGroups().map((footerGroup) => (
                <div key={footerGroup.id} className="grid" style={{ gridTemplateColumns }}>
                  {footerGroup.headers.map((header) => {
                    const align = header.column.columnDef.meta?.align;
                    const footerValue = renderFooterValue(header.column, rows);
                    return (
                      <div
                        key={header.id}
                        className={`px-3 py-2 text-xs font-semibold text-slate-800 ${align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'}`}
                      >
                        {footerValue}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-2 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
        <span className="text-xs text-slate-400">{rows.length} record{rows.length !== 1 ? 's' : ''}</span>
        {activeFilters > 0 && (
          <button onClick={() => table.resetColumnFilters()} className="text-xs text-primary-600 hover:underline flex items-center gap-1">
            <X size={10} /> Clear {activeFilters} filter{activeFilters > 1 ? 's' : ''}
          </button>
        )}
      </div>

      {filterOpen && (() => {
        const col = table.getColumn(filterOpen);
        return col ? (
          <ColumnFilterPopup
            column={col}
            rect={filterButtonRect}
            onClose={() => { setFilterOpen(null); setFilterButtonRect(null); }}
          />
        ) : null;
      })()}
    </div>
  );
}
