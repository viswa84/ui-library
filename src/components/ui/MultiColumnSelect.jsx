import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, ChevronDown } from 'lucide-react';

// ─── Portal dropdown that escapes overflow containers ────────────────────────
function DropdownPortal({ triggerRef, open, children, minWidth = 480 }) {
  const [style, setStyle] = useState({});

  const reposition = useCallback(() => {
    if (!triggerRef.current || !open) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const dropWidth = Math.max(rect.width, minWidth);
    const spaceBelow = viewportHeight - rect.bottom;

    // Clamp left so panel doesn't overflow right edge
    const left = Math.min(rect.left, viewportWidth - dropWidth - 8);

    setStyle({
      position: 'fixed',
      left: Math.max(8, left),
      width: dropWidth,
      zIndex: 9999,
      ...(spaceBelow >= 240
        ? { top: rect.bottom + 4 }
        : { bottom: viewportHeight - rect.top + 4 }),
    });
  }, [triggerRef, open, minWidth]);

  useEffect(() => {
    if (!open) return;
    reposition();
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
    return () => {
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
    };
  }, [open, reposition]);

  if (!open) return null;
  return createPortal(
    <div style={style}>{children}</div>,
    document.body
  );
}

/**
 * MultiColumnSelect — searchable dropdown that shows a mini-table overlay.
 * Used for selecting Parties, Stock Items, Accounts etc. where user needs
 * to see multiple fields before selecting.
 */
export function MultiColumnSelect({
  label,
  value,          // selected row id
  onChange,       // (row) => void
  columns = [],   // [{ key, header, width? }]
  data = [],      // array of objects
  placeholder = 'Select...',
  error,
  required,
  disabled = false,
  className = '',
  displayKey,     // which column to show as selected value
  size = 'md',
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const displayCol = displayKey || (columns[0]?.key);

  useEffect(() => {
    const h = (e) => {
      if (
        containerRef.current && !containerRef.current.contains(e.target) &&
        !e.target.closest('[data-mc-dropdown]')
      ) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const selectedRow = data.find(r => r.id === value || r[columns[0]?.key] === value);
  const selectedLabel = selectedRow ? selectedRow[displayCol] : null;

  const filtered = data.filter(row =>
    columns.some(col => String(row[col.key] ?? '').toLowerCase().includes(search.toLowerCase()))
  );

  const sizes = { xs: 'h-6 text-xs', sm: 'h-7 text-xs', md: 'h-8 text-sm', lg: 'h-10 text-sm' };
  const borderCls = error
    ? 'border-red-400'
    : open
    ? 'border-primary-500 ring-2 ring-primary-100'
    : 'border-slate-300 hover:border-slate-400';

  // Calculate min panel width from column definitions
  const panelMinWidth = Math.max(
    360,
    columns.reduce((sum, c) => sum + (c.width || 120), 0) + 32
  );

  return (
    <div className={`flex flex-col gap-1 ${className}`} ref={containerRef}>
      {label && (
        <label className="text-xs font-medium text-slate-600">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          onClick={() => { setOpen(p => !p); setSearch(''); }}
          className={`w-full ${sizes[size]} px-3 flex items-center justify-between gap-2 rounded-md border bg-white transition-all duration-150 ${borderCls} disabled:bg-slate-50 disabled:cursor-not-allowed focus:outline-none`}
        >
          <span className={selectedLabel ? 'text-slate-900 truncate' : 'text-slate-400'}>
            {selectedLabel || placeholder}
          </span>
          <span className="flex items-center gap-1 flex-shrink-0">
            {value && (
              <span
                onClick={(e) => { e.stopPropagation(); onChange(null); }}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={12} />
              </span>
            )}
            <ChevronDown
              size={14}
              className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
            />
          </span>
        </button>

        <DropdownPortal triggerRef={triggerRef} open={open} minWidth={panelMinWidth}>
          <div
            data-mc-dropdown
            className="bg-white border border-slate-200 rounded-lg shadow-xl fade-in overflow-hidden"
          >
            {/* Search bar */}
            <div className="p-2 border-b border-slate-100">
              <div className="flex items-center gap-2 px-2 py-1.5 bg-slate-50 rounded border border-slate-200">
                <Search size={12} className="text-slate-400 flex-shrink-0" />
                <input
                  autoFocus
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={`Search ${data.length} records...`}
                  className="flex-1 text-xs bg-transparent outline-none text-slate-700 placeholder:text-slate-400 min-w-[160px]"
                />
                {search && (
                  <button
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setSearch('')}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>

            {/* Table */}
            <div className="overflow-auto max-h-60">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                  <tr>
                    {columns.map(col => (
                      <th
                        key={col.key}
                        className="text-left px-3 py-2 font-medium text-slate-600 whitespace-nowrap"
                        style={col.width ? { width: col.width, minWidth: col.width } : {}}
                      >
                        {col.header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={columns.length} className="px-3 py-4 text-center text-slate-400">
                        No results found
                      </td>
                    </tr>
                  )}
                  {filtered.map((row, i) => (
                    <tr
                      key={row.id ?? i}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => { onChange(row); setOpen(false); }}
                      className={`cursor-pointer border-b border-slate-50 transition-colors ${
                        (row.id === value || row[columns[0]?.key] === value)
                          ? 'bg-primary-50'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      {columns.map(col => (
                        <td key={col.key} className="px-3 py-2 text-slate-700 whitespace-nowrap">
                          {row[col.key] ?? '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-3 py-1.5 border-t border-slate-100 bg-slate-50 text-xs text-slate-400">
              {filtered.length} of {data.length} records
            </div>
          </div>
        </DropdownPortal>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
