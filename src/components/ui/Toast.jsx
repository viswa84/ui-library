import { createContext, useContext, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const configs = {
  success: { icon: <CheckCircle size={16} />, cls: 'border-l-4 border-emerald-500 bg-white', iconCls: 'text-emerald-600', titleCls: 'text-emerald-800' },
  error:   { icon: <XCircle size={16} />,     cls: 'border-l-4 border-red-500 bg-white',     iconCls: 'text-red-600',     titleCls: 'text-red-800' },
  warning: { icon: <AlertTriangle size={16} />,cls: 'border-l-4 border-amber-500 bg-white',  iconCls: 'text-amber-600',   titleCls: 'text-amber-800' },
  info:    { icon: <Info size={16} />,         cls: 'border-l-4 border-sky-500 bg-white',     iconCls: 'text-sky-600',     titleCls: 'text-sky-800' },
};

function ToastItem({ toast, onRemove }) {
  const cfg = configs[toast.type] || configs.info;
  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-lg shadow-lg min-w-[280px] max-w-sm ${cfg.cls} slide-in-right`}>
      <span className={`flex-shrink-0 mt-0.5 ${cfg.iconCls}`}>{cfg.icon}</span>
      <div className="flex-1 min-w-0">
        {toast.title && <p className={`text-sm font-semibold ${cfg.titleCls}`}>{toast.title}</p>}
        {toast.message && <p className="text-xs text-slate-600 mt-0.5">{toast.message}</p>}
        {toast.action && (
          <button onClick={toast.action.onClick} className="text-xs text-primary-600 font-medium mt-1 hover:underline">
            {toast.action.label}
          </button>
        )}
      </div>
      <button onClick={() => onRemove(toast.id)} className="text-slate-400 hover:text-slate-600 flex-shrink-0 mt-0.5">
        <X size={14} />
      </button>
    </div>
  );
}

const POSITION_CLASSES = {
  'top-right':     'top-4 right-4 items-end',
  'top-left':      'top-4 left-4 items-start',
  'top-center':    'top-4 left-1/2 -translate-x-1/2 items-center',
  'bottom-right':  'bottom-4 right-4 items-end',
  'bottom-left':   'bottom-4 left-4 items-start',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 items-center',
};

export function ToastProvider({ children, position: defaultPosition = 'top-right' }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback(({ type = 'info', title, message, duration = 4000, action, position }) => {
    const id = Date.now() + Math.random();
    setToasts(p => [...p, { id, type, title, message, action, position: position || defaultPosition }]);
    if (duration > 0) {
      setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), duration);
    }
    return id;
  }, [defaultPosition]);

  const remove = useCallback((id) => setToasts(p => p.filter(t => t.id !== id)), []);

  const grouped = toasts.reduce((acc, t) => {
    const pos = t.position || defaultPosition;
    if (!acc[pos]) acc[pos] = [];
    acc[pos].push(t);
    return acc;
  }, {});

  return (
    <ToastContext.Provider value={{ show, remove }}>
      {children}
      {createPortal(
        <>
          {Object.entries(grouped).map(([pos, items]) => (
            <div
              key={pos}
              className={`fixed z-[100] flex flex-col gap-2 ${POSITION_CLASSES[pos] || POSITION_CLASSES['top-right']}`}
            >
              {items.map(t => <ToastItem key={t.id} toast={t} onRemove={remove} />)}
            </div>
          ))}
        </>,
        document.body
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

// Standalone alert banner
export function Alert({ type = 'info', title, message, onDismiss, className = '' }) {
  const cfg = configs[type] || configs.info;
  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-lg ${cfg.cls} ${className}`}>
      <span className={`flex-shrink-0 mt-0.5 ${cfg.iconCls}`}>{cfg.icon}</span>
      <div className="flex-1">
        {title && <p className={`text-sm font-semibold ${cfg.titleCls}`}>{title}</p>}
        {message && <p className="text-xs text-slate-600 mt-0.5">{message}</p>}
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="text-slate-400 hover:text-slate-600 flex-shrink-0">
          <X size={14} />
        </button>
      )}
    </div>
  );
}
