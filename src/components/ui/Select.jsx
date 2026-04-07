import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, X, Search } from 'lucide-react';

// ─── Portal dropdown that escapes overflow containers ────────────────────────
function DropdownPortal({ triggerRef, open, children, minWidth }) {
  const [style, setStyle] = useState({});

  const reposition = useCallback(() => {
    if (!triggerRef.current || !open) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const spaceBelow = viewportHeight - rect.bottom;
    const dropHeight = 280; // max expected height

    setStyle({
      position: 'fixed',
      left: rect.left,
      width: Math.max(rect.width, minWidth || 0),
      zIndex: 9999,
      ...(spaceBelow >= dropHeight || spaceBelow >= 160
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

// ─── Single searchable select ────────────────────────────────────────────────
export function Select({
  label, options = [], value, onChange, placeholder = 'Select...', error, helper,
  required, disabled = false, clearable = false, size = 'md', className = '',
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (
        containerRef.current && !containerRef.current.contains(e.target) &&
        !e.target.closest('[data-select-dropdown]')
      ) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const filtered = options.filter(o =>
    (typeof o === 'string' ? o : o.label).toLowerCase().includes(search.toLowerCase())
  );
  const selected = options.find(o => (typeof o === 'string' ? o : o.value) === value);
  const selectedLabel = selected ? (typeof selected === 'string' ? selected : selected.label) : null;

  const sizes = { xs: 'h-6 text-xs', sm: 'h-7 text-xs', md: 'h-8 text-sm', lg: 'h-10 text-sm' };
  const borderCls = error
    ? 'border-red-400'
    : open
    ? 'border-primary-500 ring-2 ring-primary-100'
    : 'border-slate-300 hover:border-slate-400';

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
          <span className={selectedLabel ? 'text-slate-900' : 'text-slate-400'}>
            {selectedLabel || placeholder}
          </span>
          <span className="flex items-center gap-1 flex-shrink-0">
            {clearable && value && (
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

        <DropdownPortal triggerRef={triggerRef} open={open}>
          <div
            data-select-dropdown
            className="bg-white border border-slate-200 rounded-lg shadow-xl fade-in overflow-hidden"
          >
            <div className="p-2 border-b border-slate-100">
              <div className="flex items-center gap-2 px-2 py-1 bg-slate-50 rounded border border-slate-200">
                <Search size={12} className="text-slate-400" />
                <input
                  autoFocus
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="flex-1 text-xs bg-transparent outline-none text-slate-700 placeholder:text-slate-400"
                />
              </div>
            </div>
            <ul className="max-h-48 overflow-y-auto py-1">
              {filtered.length === 0 && (
                <li className="px-3 py-2 text-xs text-slate-400 text-center">No results</li>
              )}
              {filtered.map((o, i) => {
                const val = typeof o === 'string' ? o : o.value;
                const lbl = typeof o === 'string' ? o : o.label;
                return (
                  <li
                    key={i}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => { onChange(val); setOpen(false); }}
                    className={`flex items-center justify-between px-3 py-2 text-sm cursor-pointer transition-colors ${
                      value === val
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {lbl}
                    {value === val && <Check size={12} className="text-primary-600" />}
                  </li>
                );
              })}
            </ul>
          </div>
        </DropdownPortal>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {helper && !error && <p className="text-xs text-slate-400">{helper}</p>}
    </div>
  );
}

// ─── Multi-select with chips ──────────────────────────────────────────────────
export function MultiSelect({
  label, options = [], value = [], onChange, placeholder = 'Select...', error,
  required, disabled = false, className = '',
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (
        containerRef.current && !containerRef.current.contains(e.target) &&
        !e.target.closest('[data-select-dropdown]')
      ) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const filtered = options.filter(o =>
    (typeof o === 'string' ? o : o.label).toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (val) => {
    onChange(value.includes(val) ? value.filter(v => v !== val) : [...value, val]);
  };
  const getLabel = (val) => {
    const o = options.find(o => (typeof o === 'string' ? o : o.value) === val);
    return o ? (typeof o === 'string' ? o : o.label) : val;
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`} ref={containerRef}>
      {label && (
        <label className="text-xs font-medium text-slate-600">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <div
          ref={triggerRef}
          onClick={() => { if (!disabled) setOpen(p => !p); }}
          className={`min-h-8 px-2 py-1 flex flex-wrap gap-1 items-center rounded-md border bg-white cursor-pointer transition-all ${
            open ? 'border-primary-500 ring-2 ring-primary-100' : 'border-slate-300 hover:border-slate-400'
          } ${disabled ? 'bg-slate-50 cursor-not-allowed' : ''}`}
        >
          {value.length === 0 && <span className="text-xs text-slate-400 px-1">{placeholder}</span>}
          {value.map(v => (
            <span key={v} className="inline-flex items-center gap-1 bg-primary-100 text-primary-800 text-xs px-2 py-0.5 rounded-full">
              {getLabel(v)}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); toggle(v); }}
                className="hover:text-primary-600"
              >
                <X size={10} />
              </button>
            </span>
          ))}
          <div className="ml-auto flex items-center gap-1">
            {value.length > 0 && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onChange([]); }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={12} />
              </button>
            )}
            <ChevronDown
              size={14}
              className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
            />
          </div>
        </div>

        <DropdownPortal triggerRef={triggerRef} open={open}>
          <div
            data-select-dropdown
            className="bg-white border border-slate-200 rounded-lg shadow-xl fade-in overflow-hidden"
          >
            <div className="p-2 border-b border-slate-100 flex gap-2">
              <div className="flex-1 flex items-center gap-2 px-2 py-1 bg-slate-50 rounded border border-slate-200">
                <Search size={12} className="text-slate-400" />
                <input
                  autoFocus
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="flex-1 text-xs bg-transparent outline-none"
                />
              </div>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onChange(options.map(o => typeof o === 'string' ? o : o.value))}
                className="text-xs text-primary-600 hover:underline whitespace-nowrap"
              >
                All
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onChange([])}
                className="text-xs text-slate-500 hover:underline whitespace-nowrap"
              >
                Clear
              </button>
            </div>
            <ul className="max-h-48 overflow-y-auto py-1">
              {filtered.map((o, i) => {
                const val = typeof o === 'string' ? o : o.value;
                const lbl = typeof o === 'string' ? o : o.label;
                const checked = value.includes(val);
                return (
                  <li
                    key={i}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => toggle(val)}
                    className={`flex items-center gap-2 px-3 py-2 text-sm cursor-pointer ${
                      checked ? 'bg-primary-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                      checked ? 'bg-primary-600 border-primary-600' : 'border-slate-300'
                    }`}>
                      {checked && <Check size={10} className="text-white" />}
                    </span>
                    <span className={checked ? 'text-primary-700' : 'text-slate-700'}>{lbl}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </DropdownPortal>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
