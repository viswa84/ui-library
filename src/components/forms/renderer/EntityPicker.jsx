import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, ChevronDown, Plus, Pencil, Eye, Loader2 } from 'lucide-react';
import { useModalDepth } from '../../ui/ModalStackContext';

// Focusable elements selector (shared with useFocusTrap)
const FOCUSABLE_SEL = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Move focus to the next (or previous) focusable element inside the nearest
 * modal wrapper ([data-modal-wrapper]).  This is needed because the EntityPicker
 * dropdown is rendered in a portal (document.body) so the modal's own focus
 * trap never sees Tab keydowns that originate from the dropdown.
 */
function focusAdjacentInModal(triggerEl, isShift) {
  if (!triggerEl) return;
  // Walk up to the nearest modal wrapper; fall back to document.body
  const wrapper = triggerEl.closest('[data-modal-wrapper]') || document.body;
  // Collect focusable nodes, excluding anything inside an open dropdown portal
  const all = [...wrapper.querySelectorAll(FOCUSABLE_SEL)].filter(
    el => !el.closest('[data-entity-dropdown]')
  );
  const idx = all.indexOf(triggerEl);
  if (idx === -1) { triggerEl.focus(); return; }
  if (isShift) {
    (all[idx - 1] || all[all.length - 1])?.focus();
  } else {
    (all[idx + 1] || all[0])?.focus();
  }
}

// ─── Portal dropdown ──────────────────────────────────────────────────────────
function DropdownPortal({ triggerRef, open, children, minWidth = 480, depth = 0 }) {
  const [style, setStyle] = useState({});

  const reposition = useCallback(() => {
    if (!triggerRef.current || !open) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const dropWidth = Math.max(rect.width, minWidth);
    const spaceBelow = viewportHeight - rect.bottom;
    const left = Math.min(rect.left, viewportWidth - dropWidth - 8);

    setStyle({
      position: 'fixed',
      left: Math.max(8, left),
      width: dropWidth,
      // Stay above the current modal (50 + depth*10) but well below next modal level
      zIndex: 50 + depth * 10 + 50,
      ...(spaceBelow >= 280
        ? { top: rect.bottom + 4 }
        : { bottom: viewportHeight - rect.top + 4 }),
    });
  }, [triggerRef, open, minWidth, depth]);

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
  return createPortal(<div style={style}>{children}</div>, document.body);
}

/**
 * EntityPicker — Multi-column searchable dropdown for selecting master entities.
 *
 * Features:
 * - Search with debounced API call (via onSearch callback)
 * - Multi-column table display
 * - Keyboard navigation: Arrow Up/Down, Enter to select, Escape to close
 * - F2 = Edit selected entity, F3 = View selected entity, F4 = Add new entity
 * - Add/Edit buttons in footer
 * - Stores full selected entity object (not just ID or display text)
 * - Portal-based positioning
 * - Focus returns to trigger after selection or after F2/F3/F4 modal closes
 *
 * @param {Object} props
 * @param {string} [props.label] - Field label
 * @param {*} props.value - Selected entity object or display string
 * @param {Function} props.onChange - (entity) => void — receives full entity object
 * @param {Array} [props.columns] - Column definitions: [{ key, header, width? }]
 * @param {Array} [props.data] - Loaded rows from API
 * @param {boolean} [props.loading] - Loading state
 * @param {Function} [props.onSearch] - (searchTerm: string) => void — triggers data fetch
 * @param {Function} [props.onAdd] - () => void — opens Add form modal
 * @param {Function} [props.onEdit] - (entity) => void — opens Edit form for selected entity
 * @param {Function} [props.onView] - (entity) => void — opens View for selected entity
 * @param {string} [props.displayKey='Search_Value'] - Which key to show as selected text
 * @param {string} [props.placeholder]
 * @param {string} [props.error]
 * @param {boolean} [props.required]
 * @param {boolean} [props.disabled]
 * @param {string} [props.size='sm']
 * @param {string} [props.className]
 */
export function EntityPicker({
  label,
  value,
  onChange,
  columns: columnsProp,
  data = [],
  loading = false,
  onSearch,
  onAdd,
  onEdit,
  onView,
  displayKey = 'Search_Value',
  placeholder = 'Search...',
  error,
  required = false,
  disabled = false,
  size = 'sm',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const inputRef = useRef(null);
  const rowRefs = useRef([]);
  const searchTimerRef = useRef(null);

  // Get current modal nesting depth for z-index layering
  const depth = useModalDepth();

  // Auto-detect columns from first data row if not provided
  const columns = columnsProp?.length ? columnsProp : buildColumnsFromData(data);

  // Get the display text for the currently selected value
  const displayText = getDisplayText(value, displayKey);

  // ─── Outside click handler ──────────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (
        containerRef.current && !containerRef.current.contains(e.target) &&
        !e.target.closest('[data-entity-dropdown]')
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ─── Search handler (debounced) ─────────────────────────────────────────
  const handleSearchChange = useCallback((term) => {
    setSearch(term);
    setHighlightIdx(-1);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      onSearch?.(term);
    }, 300);
  }, [onSearch]);

  // Cleanup timer
  useEffect(() => () => { if (searchTimerRef.current) clearTimeout(searchTimerRef.current); }, []);

  // ─── Filter data locally (for static dropdowns or while debounce loads) ─
  const filtered = search && !onSearch
    ? data.filter(row =>
        columns.some(col =>
          String(row[col.key] ?? '').toLowerCase().includes(search.toLowerCase())
        )
      )
    : data;

  // ─── Scroll highlighted row into view ───────────────────────────────────
  useEffect(() => {
    if (highlightIdx >= 0 && rowRefs.current[highlightIdx]) {
      rowRefs.current[highlightIdx].scrollIntoView({ block: 'nearest' });
    }
  }, [highlightIdx]);

  // ─── Select entity ─────────────────────────────────────────────────────
  // skipFocusTrigger = true when Tab is handling its own focus movement
  const selectEntity = useCallback((entity, skipFocusTrigger = false) => {
    onChange(entity);
    setSearch('');
    setOpen(false);
    setHighlightIdx(-1);
    if (!skipFocusTrigger) {
      // Return focus to the trigger button so the parent modal's Tab cycle stays correct
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, [onChange]);

  // ─── Open dropdown ─────────────────────────────────────────────────────
  const handleOpen = useCallback(() => {
    if (disabled) return;
    setOpen(true);
    setSearch('');
    setHighlightIdx(-1);
    // Trigger initial fetch
    onSearch?.('');
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [disabled, onSearch]);

  // ─── Keyboard handler ──────────────────────────────────────────────────
  const handleKeyDown = useCallback((e) => {
    if (!open) {
      // F2/F3 work even when dropdown is closed if a value is already selected
      if (e.key === 'F3' && value && onView) {
        e.preventDefault();
    
        triggerRef.current?.focus();
        requestAnimationFrame(() => onView(value));
        return;
      }
      if (e.key === 'F2' && value && onEdit) {
        e.preventDefault();
    
        triggerRef.current?.focus();
        requestAnimationFrame(() => onEdit(value));
        return;
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightIdx(prev => Math.min(prev + 1, filtered.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightIdx(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightIdx >= 0 && filtered[highlightIdx]) {
          selectEntity(filtered[highlightIdx]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setOpen(false);
    
        triggerRef.current?.focus();
        break;
      case 'Tab': {
        // Always intercept Tab when the dropdown is open — we manage focus manually
        // because the search input lives in a portal (outside the modal's DOM tree),
        // so the modal's own focus trap never sees this keydown.
        e.preventDefault();
        const isShift = e.shiftKey;

        // Select the highlighted row, or the first result if the user typed something
        if (highlightIdx >= 0 && filtered[highlightIdx]) {
          // skipFocusTrigger=true — we'll move to the next field ourselves below
          selectEntity(filtered[highlightIdx], true);
        } else if (search && filtered.length > 0) {
          selectEntity(filtered[0], true);
        } else {
          // Nothing to select — just close the dropdown
          setOpen(false);
          setSearch('');
          setHighlightIdx(-1);
        }

        // Move focus to the adjacent field inside the modal
        // (use the trigger element as the reference point)
        requestAnimationFrame(() => focusAdjacentInModal(triggerRef.current, isShift));
        break;
      }
      case 'F2': {
        // Close dropdown first, then focus trigger, then open entity edit modal
        e.preventDefault();
        const entityToEdit = highlightIdx >= 0 ? filtered[highlightIdx] : value;
        setOpen(false);
        requestAnimationFrame(() => {
      
          triggerRef.current?.focus();
          if (entityToEdit && onEdit) onEdit(entityToEdit);
        });
        break;
      }
      case 'F3': {
        // Close dropdown first, then focus trigger, then open entity view modal
        e.preventDefault();
        const entityToView = highlightIdx >= 0 ? filtered[highlightIdx] : value;
        setOpen(false);
        requestAnimationFrame(() => {
      
          triggerRef.current?.focus();
          if (entityToView && onView) onView(entityToView);
        });
        break;
      }
      case 'F4':
        // Close dropdown first, then focus trigger, then open entity add modal
        // Pass onChange as selectCallback so the new entity auto-selects in the picker
        e.preventDefault();
        setOpen(false);
        requestAnimationFrame(() => {
          triggerRef.current?.focus();
          onAdd?.(onChange);
        });
        break;
    }
  }, [open, filtered, highlightIdx, value, onChange, onView, onEdit, onAdd, search, selectEntity]);

  // ─── Sizing ─────────────────────────────────────────────────────────────
  const sizes = { xs: 'h-6 text-xs', sm: 'h-7 text-xs', md: 'h-8 text-sm', lg: 'h-10 text-sm' };
  const borderCls = error
    ? 'border-red-400'
    : open ? 'border-primary-500 ring-2 ring-primary-100'
    : 'border-slate-300 hover:border-slate-400';

  const panelMinWidth = Math.max(360, columns.reduce((sum, c) => sum + (c.width || 120), 0) + 64);

  return (
    <div className={`flex flex-col gap-1 ${className}`} ref={containerRef}>
      {label && (
        <label className="text-xs font-medium text-slate-600">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}

      <div className="relative" onKeyDown={handleKeyDown}>
        {/* Trigger button */}
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          onClick={handleOpen}
          className={`w-full ${sizes[size]} px-3 flex items-center justify-between gap-2 rounded-md border bg-white transition-all duration-150 ${borderCls} disabled:bg-slate-50 disabled:cursor-not-allowed focus:outline-none`}
        >
          <span className={displayText ? 'text-slate-900 truncate text-left' : 'text-slate-400'}>
            {displayText || placeholder}
          </span>
          <span className="flex items-center gap-1 flex-shrink-0">
            {value && (
              <span
                onClick={(e) => { e.stopPropagation(); onChange(null); setSearch(''); }}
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

        {/* Dropdown portal */}
        <DropdownPortal triggerRef={triggerRef} open={open} minWidth={panelMinWidth} depth={depth}>
          <div
            data-entity-dropdown
            className="bg-white border border-slate-200 rounded-lg shadow-xl fade-in overflow-hidden flex flex-col"
            style={{ maxHeight: 380 }}
          >
            {/* Search input */}
            <div className="p-2 border-b border-slate-100 flex-shrink-0">
              <div className="flex items-center gap-2 px-2 py-1.5 bg-slate-50 rounded border border-slate-200">
                <Search size={12} className="text-slate-400 flex-shrink-0" />
                <input
                  ref={inputRef}
                  value={search}
                  onChange={e => handleSearchChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Search ${data.length} records...`}
                  className="flex-1 text-xs bg-transparent outline-none text-slate-700 placeholder:text-slate-400"
                  autoFocus
                />
                {loading && <Loader2 size={12} className="text-primary-500 animate-spin flex-shrink-0" />}
                {search && !loading && (
                  <button onMouseDown={e => e.preventDefault()} onClick={() => handleSearchChange('')} className="text-slate-400 hover:text-slate-600">
                    <X size={12} />
                  </button>
                )}
              </div>
              {/* Keyboard shortcuts hint */}
              <div className="flex gap-3 mt-1.5 px-1">
                <span className="text-[10px] text-slate-400">
                  <kbd className="px-1 py-0.5 bg-slate-100 rounded text-[9px] font-mono">↑↓</kbd> Navigate
                </span>
                <span className="text-[10px] text-slate-400">
                  <kbd className="px-1 py-0.5 bg-slate-100 rounded text-[9px] font-mono">Enter</kbd> Select
                </span>
                {onView && (
                  <span className="text-[10px] text-slate-400">
                    <kbd className="px-1 py-0.5 bg-slate-100 rounded text-[9px] font-mono">F3</kbd> View
                  </span>
                )}
                {onEdit && (
                  <span className="text-[10px] text-slate-400">
                    <kbd className="px-1 py-0.5 bg-slate-100 rounded text-[9px] font-mono">F2</kbd> Edit
                  </span>
                )}
                {onAdd && (
                  <span className="text-[10px] text-slate-400">
                    <kbd className="px-1 py-0.5 bg-slate-100 rounded text-[9px] font-mono">F4</kbd> Add
                  </span>
                )}
              </div>
            </div>

            {/* Table */}
            <div className="overflow-auto flex-1">
              {loading && filtered.length === 0 ? (
                <div className="flex items-center justify-center py-8 text-xs text-slate-400">
                  <Loader2 size={16} className="animate-spin mr-2" />
                  Loading...
                </div>
              ) : filtered.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Data Not Found
                </div>
              ) : (
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                    <tr>
                      {columns.map(col => (
                        <th
                          key={col.key}
                          className="text-left px-3 py-2 font-semibold text-slate-600 whitespace-nowrap"
                          style={col.width ? { width: col.width, minWidth: col.width } : {}}
                        >
                          {col.header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((row, i) => {
                      const isSelected = row._id === value?._id || row.id === value?.id;
                      const isHighlighted = i === highlightIdx;

                      return (
                        <tr
                          key={row._id || row.id || i}
                          ref={el => (rowRefs.current[i] = el)}
                          onMouseDown={e => e.preventDefault()}
                          onClick={() => selectEntity(row)}
                          onMouseEnter={() => setHighlightIdx(i)}
                          className={`cursor-pointer border-b border-slate-50 transition-colors ${
                            isHighlighted
                              ? 'bg-primary-100'
                              : isSelected
                              ? 'bg-primary-50'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          {columns.map(col => (
                            <td key={col.key} className="px-3 py-2 text-slate-700 whitespace-nowrap">
                              {formatCellValue(row[col.key])}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Footer with Add/Edit/View buttons */}
            <div className="px-3 py-2 border-t border-slate-100 bg-slate-50 flex items-center justify-between flex-shrink-0">
              <span className="text-[10px] text-slate-400">
                {filtered.length} of {data.length} records
              </span>
              <div className="flex items-center gap-3">
                {onAdd && (
                  <button
                    type="button"
                    onMouseDown={e => { e.preventDefault(); e.stopPropagation(); }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpen(false);
                      requestAnimationFrame(() => {
                        triggerRef.current?.focus();
                        onAdd(onChange);
                      });
                    }}
                    className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-medium"
                  >
                    <Plus size={13} /> Add
                  </button>
                )}
                {onEdit && (
                  <button
                    type="button"
                    onMouseDown={e => { e.preventDefault(); e.stopPropagation(); }}
                    onClick={(e) => {
                      e.stopPropagation();
                      const entity = highlightIdx >= 0 ? filtered[highlightIdx] : value;
                      setOpen(false);
                      requestAnimationFrame(() => {
                    
                        triggerRef.current?.focus();
                        if (entity && onEdit) onEdit(entity);
                      });
                    }}
                    className="flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                  >
                    <Pencil size={11} /> Edit
                  </button>
                )}
                {onView && (
                  <button
                    type="button"
                    onMouseDown={e => { e.preventDefault(); e.stopPropagation(); }}
                    onClick={(e) => {
                      e.stopPropagation();
                      const entity = highlightIdx >= 0 ? filtered[highlightIdx] : value;
                      setOpen(false);
                      requestAnimationFrame(() => {
                    
                        triggerRef.current?.focus();
                        if (entity && onView) onView(entity);
                      });
                    }}
                    className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 font-medium"
                  >
                    <Eye size={12} /> View
                  </button>
                )}
              </div>
            </div>
          </div>
        </DropdownPortal>
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getDisplayText(value, displayKey) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    return value[displayKey] || value.Search_Value || value.Name || value.name || '';
  }
  return String(value);
}

function buildColumnsFromData(data) {
  if (!data?.length) return [{ key: 'Search_Value', header: 'Name' }];
  const first = data[0];
  const keys = Object.keys(first).filter(
    k => k !== '__typename' && k !== '_id' && k !== 'id' && k !== 'Search_Value'
      && typeof first[k] !== 'object' && first[k] !== null
  );
  return keys.slice(0, 3).map(key => ({
    key,
    header: key.replace(/_/g, ' '),
  }));
}

function formatCellValue(val) {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  return String(val);
}
