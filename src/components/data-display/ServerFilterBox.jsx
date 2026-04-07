import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLazyQuery } from '@apollo/client/react';
import { Search, X, CheckSquare, Square, SlidersHorizontal, Filter } from 'lucide-react';

/**
 * ServerFilterBox
 *
 * A per-column filter popup for ServerTable.
 * Filter options are fetched from the backend via GraphQL — not from in-memory data.
 * This means the option counts stay accurate as other filters are applied.
 *
 * Props:
 *   field                {string}   - field/column key being filtered
 *   label                {string}   - display label for the filter button
 *   activeFilters        {object}   - ALL currently applied filters { field: [values] }
 *                                    (self is automatically excluded when fetching options)
 *   value                {string[]} - currently selected values for this field
 *   onApply              {(values: string[]) => void}
 *   onClear              {() => void}
 *   filterOptionsQuery   {DocumentNode} - GQL query returning [{value, count}]
 *   filterQueryVariables {object}   - extra variables (profileType, keyword, etc.)
 *   disabled             {boolean}
 */
export function ServerFilterBox({
  field,
  label,
  activeFilters = {},
  value: externalValue = [],
  onApply,
  onClear,
  filterOptionsQuery,
  filterQueryVariables = {},
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [tempSelected, setTempSelected] = useState([]);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const buttonRef = useRef(null);
  const popupRef = useRef(null);
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  const isActive = externalValue.length > 0;

  // ── GraphQL lazy query ─────────────────────────────────────────────
  const [fetchOptions, { data, loading }] = useLazyQuery(filterOptionsQuery, {
    fetchPolicy: 'network-only',
  });

  const options = data?.[Object.keys(data || {})[0]] ?? [];

  // ── Fetch with debounce ────────────────────────────────────────────
  const doFetch = useCallback((searchTerm) => {
    // Exclude self from the filters passed to backend (avoids circular dependency)
    const effectiveFilters = { ...activeFilters };
    delete effectiveFilters[field];

    fetchOptions({
      variables: {
        field,
        filters: Object.keys(effectiveFilters).length ? effectiveFilters : undefined,
        search: searchTerm || undefined,
        limit: 300,
        ...filterQueryVariables,
      },
    });
  }, [field, activeFilters, fetchOptions, filterQueryVariables]);

  // On search change, debounce re-fetch
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doFetch(val), 400);
  };

  // ── Open / close ───────────────────────────────────────────────────
  const handleOpen = () => {
    if (!filterOptionsQuery || disabled) return;

    // Calculate popup position from button
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const popupWidth = 280;
      const viewportWidth = window.innerWidth;
      const left = rect.left + popupWidth > viewportWidth
        ? rect.right - popupWidth
        : rect.left;
      setPosition({ top: rect.bottom + 4, left });
    }

    setTempSelected([...externalValue]);
    setSearch('');
    setOpen(true);
    doFetch('');
    setTimeout(() => searchRef.current?.focus(), 60);
  };

  const handleClose = useCallback(() => {
    setOpen(false);
    setSearch('');
    clearTimeout(debounceRef.current);
  }, []);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (
        popupRef.current && !popupRef.current.contains(e.target) &&
        buttonRef.current && !buttonRef.current.contains(e.target)
      ) {
        handleClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, handleClose]);

  // Cleanup on unmount
  useEffect(() => () => clearTimeout(debounceRef.current), []);

  // ── Selection helpers ──────────────────────────────────────────────
  const toggleOption = (val) => {
    setTempSelected((prev) =>
      prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]
    );
  };

  const allVisible = options.map((o) => String(o.value));
  const allSelected = allVisible.length > 0 && allVisible.every((v) => tempSelected.includes(v));
  const someSelected = allVisible.some((v) => tempSelected.includes(v));

  const handleSelectAll = () => {
    if (allSelected) {
      setTempSelected((prev) => prev.filter((v) => !allVisible.includes(v)));
    } else {
      setTempSelected((prev) => [...new Set([...prev, ...allVisible])]);
    }
  };

  const handleApply = () => {
    onApply?.(tempSelected);
    handleClose();
  };

  const handleClear = () => {
    setTempSelected([]);
    onClear?.();
    handleClose();
  };

  // ── Render ─────────────────────────────────────────────────────────
  return (
    <>
      {/* Trigger button */}
      <button
        ref={buttonRef}
        onClick={handleOpen}
        disabled={disabled || !filterOptionsQuery}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
          isActive
            ? 'bg-primary-100 text-primary-700 border border-primary-300'
            : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200 hover:text-slate-700'
        } disabled:opacity-40 disabled:cursor-not-allowed`}
        title={`Filter by ${label}`}
      >
        <Filter size={10} />
        {label}
        {isActive && (
          <span className="ml-0.5 bg-primary-600 text-white text-[9px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center flex-shrink-0">
            {externalValue.length}
          </span>
        )}
      </button>

      {/* Popup (portal) */}
      {open && createPortal(
        <div
          ref={popupRef}
          style={{ top: position.top, left: position.left, width: 280 }}
          className="fixed z-[9999] bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-slate-100 bg-slate-50">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <SlidersHorizontal size={12} className="text-primary-500" />
              {label}
            </span>
            <button onClick={handleClose} className="text-slate-400 hover:text-slate-600">
              <X size={13} />
            </button>
          </div>

          {/* Search */}
          <div className="px-3 py-2 border-b border-slate-100">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder="Search options..."
                className="w-full h-7 pl-7 pr-2 text-xs rounded-md border border-slate-200 bg-white focus:outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-200"
              />
            </div>
          </div>

          {/* Select all */}
          {options.length > 0 && (
            <button
              onClick={handleSelectAll}
              className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 border-b border-slate-100 transition-colors"
            >
              {allSelected
                ? <CheckSquare size={13} className="text-primary-500 flex-shrink-0" />
                : someSelected
                  ? <div className="w-[13px] h-[13px] rounded-sm border-2 border-primary-400 bg-primary-100 flex-shrink-0" />
                  : <Square size={13} className="text-slate-400 flex-shrink-0" />
              }
              <span>Select all ({options.length})</span>
            </button>
          )}

          {/* Options list */}
          <div className="overflow-y-auto max-h-56 scrollbar-thin">
            {loading && (
              <div className="py-4 flex items-center justify-center">
                <div className="w-4 h-4 rounded-full border-2 border-primary-300 border-t-primary-600 animate-spin" />
              </div>
            )}
            {!loading && options.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-4">No options found</p>
            )}
            {!loading && options.map((opt) => {
              const val = String(opt.value ?? '');
              const selected = tempSelected.includes(val);
              return (
                <label
                  key={val}
                  className="flex items-center gap-2 px-3 py-1.5 cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleOption(val)}
                    className="h-3 w-3 accent-primary-600 cursor-pointer flex-shrink-0"
                  />
                  <span className="flex-1 text-xs text-slate-700 truncate" title={val}>
                    {val || <span className="text-slate-400 italic">Empty</span>}
                  </span>
                  {opt.count !== undefined && (
                    <span className="text-[10px] text-slate-400 flex-shrink-0">{opt.count}</span>
                  )}
                </label>
              );
            })}
          </div>

          {/* Footer buttons */}
          <div className="flex items-center gap-2 px-3 py-2.5 border-t border-slate-100 bg-slate-50">
            <button
              onClick={handleClear}
              className="flex-1 h-7 text-xs rounded-md border border-slate-200 text-slate-500 hover:bg-white transition-colors"
            >
              Clear
            </button>
            <button
              onClick={handleApply}
              className="flex-1 h-7 text-xs rounded-md bg-primary-600 text-white font-medium hover:bg-primary-700 transition-colors"
            >
              Apply {tempSelected.length > 0 && `(${tempSelected.length})`}
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
