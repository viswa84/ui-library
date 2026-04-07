/**
 * SideBySideRow — grid layout for 2-3 fields rendered side by side.
 */
export function SideBySideRow({ children, columns = 2, label }) {
  const gridCls = columns >= 3 ? 'grid-cols-3' : 'grid-cols-2';

  return (
    <div>
      {label && (
        <p className="text-xs font-medium text-slate-500 mb-1.5">{label}</p>
      )}
      <div className={`grid ${gridCls} gap-3`}>
        {children}
      </div>
    </div>
  );
}
