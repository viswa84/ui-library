/**
 * FormField — label + control wrapper with error/helper text.
 * Children receive the error prop if you want to style the input.
 */
export function FormField({ label, required, error, helper, children, className = '', horizontal = false }) {
  if (horizontal) {
    return (
      <div className={`flex items-start gap-4 ${className}`}>
        <label className="text-xs font-medium text-slate-600 w-36 flex-shrink-0 pt-2">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        <div className="flex-1">
          {children}
          {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
          {helper && !error && <p className="text-xs text-slate-400 mt-1">{helper}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-xs font-medium text-slate-600">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
      {helper && !error && <p className="text-xs text-slate-400">{helper}</p>}
    </div>
  );
}
