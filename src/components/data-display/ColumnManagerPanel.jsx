import { useState, useEffect, useCallback } from 'react';
import { GripVertical, X, Eye, EyeOff, RotateCcw, Save } from 'lucide-react';

/**
 * ColumnManagerPanel
 *
 * Right-side drawer for user-specific column management.
 * Allows drag-to-reorder and toggle visibility of columns.
 *
 * Designed to work with the backend's:
 *   GetUserTableColumnManagementWithUserId_Page_ID (read)
 *   UpdateUserTableColumnManagement (write — per-column Status + Serial_No)
 *   ResetUserTableColumnManagement (reset to admin defaults)
 *
 * Props:
 *   open           {boolean}
 *   onClose        {() => void}
 *   columns        {Array}    - current column config from backend:
 *                               [{ _id, Field_Name, Table_Column_Name, Status, Serial_No }]
 *   onSave         {(updated: Array) => Promise<void>} - called with updated config array
 *   onReset        {() => Promise<void>} - called to reset to defaults
 *   saving         {boolean}  - true while onSave is running
 */
export function ColumnManagerPanel({
  open,
  onClose,
  columns: initialColumns = [],
  onSave,
  onReset,
  saving = false,
}) {
  const [items, setItems] = useState([]);
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  // ── Sync items when columns prop changes or panel opens ────────────
  useEffect(() => {
    if (open) {
      setItems(
        [...initialColumns].sort((a, b) => (a.Serial_No ?? 999) - (b.Serial_No ?? 999))
      );
    }
  }, [open, initialColumns]);

  // ── Toggle visibility ──────────────────────────────────────────────
  const toggleVisibility = useCallback((idx) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, Status: !item.Status } : item))
    );
  }, []);

  // ── Drag and drop (HTML5) ──────────────────────────────────────────
  const handleDragStart = (idx) => {
    setDragIndex(idx);
  };

  const handleDragOver = (e, idx) => {
    e.preventDefault();
    setDragOverIndex(idx);
  };

  const handleDrop = (e, idx) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === idx) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(idx, 0, moved);
      return next;
    });
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  // ── Save ───────────────────────────────────────────────────────────
  const handleSave = async () => {
    const updated = items.map((item, idx) => ({
      ...item,
      Serial_No: idx + 1,
    }));
    await onSave?.(updated);
    onClose();
  };

  // ── Select/deselect all ────────────────────────────────────────────
  const allVisible = items.every((i) => i.Status);
  const toggleAll = () => {
    setItems((prev) => prev.map((item) => ({ ...item, Status: !allVisible })));
  };

  // ── Keyboard close ─────────────────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // ── Render ─────────────────────────────────────────────────────────
  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-screen w-72 bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 bg-slate-50">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Manage Columns</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Drag to reorder · toggle to show/hide</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Select all toggle */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 bg-white">
          <span className="text-xs text-slate-600 font-medium">
            {items.filter((i) => i.Status).length} of {items.length} visible
          </span>
          <button
            onClick={toggleAll}
            className="text-xs text-primary-600 hover:underline font-medium"
          >
            {allVisible ? 'Hide all' : 'Show all'}
          </button>
        </div>

        {/* Column list (drag and drop) */}
        <div className="flex-1 overflow-y-auto py-1 scrollbar-thin">
          {items.map((item, idx) => (
            <div
              key={item._id || item.Field_Name}
              draggable
              onDragStart={() => handleDragStart(idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={handleDragEnd}
              className={`flex items-center gap-2 px-3 py-2.5 border-b border-slate-50 transition-all cursor-grab active:cursor-grabbing ${
                dragOverIndex === idx && dragIndex !== idx
                  ? 'bg-primary-50 border-l-2 border-l-primary-400'
                  : dragIndex === idx
                    ? 'opacity-40 bg-slate-100'
                    : 'bg-white hover:bg-slate-50'
              }`}
            >
              {/* Drag handle */}
              <GripVertical size={14} className="text-slate-300 flex-shrink-0" />

              {/* Column name */}
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium truncate ${item.Status ? 'text-slate-800' : 'text-slate-400 line-through'}`}>
                  {item.Table_Column_Name || item.Field_Name}
                </p>
                <p className="text-[10px] text-slate-400 truncate">{item.Field_Name}</p>
              </div>

              {/* Visibility toggle */}
              <button
                onClick={() => toggleVisibility(idx)}
                title={item.Status ? 'Hide column' : 'Show column'}
                className={`flex-shrink-0 transition-colors ${
                  item.Status ? 'text-primary-500 hover:text-primary-700' : 'text-slate-300 hover:text-slate-500'
                }`}
              >
                {item.Status ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
            </div>
          ))}
        </div>

        {/* Footer actions */}
        <div className="px-4 py-3.5 border-t border-slate-200 bg-slate-50 space-y-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full h-9 flex items-center justify-center gap-2 rounded-lg bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {saving ? (
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              <><Save size={13} /> Save Changes</>
            )}
          </button>
          {onReset && (
            <button
              onClick={async () => { await onReset?.(); onClose(); }}
              disabled={saving}
              className="w-full h-8 flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 text-slate-500 text-xs hover:bg-white transition-colors disabled:opacity-50"
            >
              <RotateCcw size={12} /> Reset to defaults
            </button>
          )}
        </div>
      </div>
    </>
  );
}
