import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { ModalStackContext, useModalDepth } from './ModalStackContext';

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  '2xl': 'max-w-6xl',
  '3xl': 'max-w-7xl',
  fullscreen: 'w-screen h-screen max-w-none m-0 rounded-none',
};

// Module-level counter for nested modal body overflow management
let modalCount = 0;

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
  headerExtra,
  noPadding = false,
  closeOnBackdrop = true,
}) {
  const wrapperRef = useRef(null);
  const dialogRef = useRef(null);
  const depth = useModalDepth();

  // Focus trap — traps Tab inside the modal, restores focus on close
  useFocusTrap(wrapperRef, open);

  // Body overflow with nesting support
  useEffect(() => {
    if (!open) return;
    modalCount++;
    if (modalCount === 1) document.body.style.overflow = 'hidden';
    return () => {
      modalCount--;
      if (modalCount === 0) document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  const isFullscreen = size === 'fullscreen';
  const zIndex = 50 + depth * 10;

  // Escape key handler — scoped to this modal via onKeyDown (not document listener)
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation(); // Prevent parent modals from also closing
      onClose?.();
    }
  };

  return createPortal(
    <ModalStackContext.Provider value={depth + 1}>
      <div
        ref={wrapperRef}
        data-modal-wrapper
        className="fixed inset-0 flex items-center justify-center"
        style={{ zIndex }}
        onKeyDown={handleKeyDown}
        onClick={closeOnBackdrop ? (e) => { if (e.target === e.currentTarget) onClose?.(); } : undefined}
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

        {/* Dialog */}
        <div
          ref={dialogRef}
          className={`relative bg-white shadow-2xl flex flex-col ${isFullscreen ? sizes.fullscreen : `rounded-xl w-full mx-4 ${sizes[size]} max-h-[90vh]`} fade-in`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-800 text-white rounded-t-xl flex-shrink-0">
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">{title}</h2>
              {subtitle && <p className="text-xs text-slate-300 mt-0.5">{subtitle}</p>}
            </div>
            {headerExtra && <div className="flex items-center gap-2 mr-3">{headerExtra}</div>}
            <button
              onClick={onClose}
              className="text-slate-300 hover:text-white hover:bg-slate-700 rounded p-1 transition-colors flex-shrink-0"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div className={`flex-1 overflow-y-auto ${noPadding ? '' : 'p-5'}`}>
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 rounded-b-xl flex-shrink-0">
              {footer}
            </div>
          )}
        </div>
      </div>
    </ModalStackContext.Provider>,
    document.body
  );
}

// Confirm dialog
export function ConfirmModal({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', confirmVariant = 'danger', loading = false }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col gap-4">
        <p className="text-sm text-slate-600">{message}</p>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="text-sm px-4 py-2 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200">Cancel</button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`text-sm px-4 py-2 rounded-md text-white ${confirmVariant === 'danger' ? 'bg-red-600 hover:bg-red-700' : 'bg-primary-600 hover:bg-primary-700'}`}
          >
            {loading ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
